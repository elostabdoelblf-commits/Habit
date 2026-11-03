package com.habitmentality.app;

import android.Manifest;
import android.content.pm.PackageManager;
import android.media.AudioFormat;
import android.media.AudioRecord;
import android.media.MediaRecorder;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.BufferedInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.HashSet;
import java.util.Set;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;
import org.json.JSONArray;
import org.json.JSONObject;
import org.vosk.Model;
import org.vosk.Recognizer;

/**
 * تعرّف على الكلام بدون إنترنت (Vosk) مع حلقة تسجيل خاصة بنا:
 *  - رفع تلقائي لمستوى الصوت الواطي (حتى x8)
 *  - مُتعرّف تاني مقيّد بقائمة أوامر (grammar) بيشتغل جنب الحر؛ لو طلع جملة من القائمة بالظبط بنفضّله
 *  - أحداث: partialResults {matches:[text]} | listeningState {status:'stopped'}
 *           level {peak:0..1} | voskInfo {peak,partials,finals,ms,gain,err,gram}
 * الموديل العربي بيتنزّل مرة واحدة إلى filesDir/vosk/ar (مش جوه الـ APK).
 */
@CapacitorPlugin(name = "VoskSpeech")
public class VoskSpeechPlugin extends Plugin {
    private Model model;
    private Thread loop;
    private final Object lock = new Object();
    private volatile boolean running = false;
    private volatile boolean quiet = false;
    private volatile boolean cancel = false;

    private File root() { return new File(getContext().getFilesDir(), "vosk"); }
    private File modelDir() { return new File(root(), "ar"); }
    private boolean valid(File d) { return d != null && d.isDirectory() && new File(d, "am").isDirectory(); }

    private static String join(String a, String b) { return (a + " " + b).trim(); }

    private static String field(String h, String k) {
        try { return new JSONObject(h).optString(k, "").trim(); } catch (Exception e) { return ""; }
    }

    private void emit(String t) {
        if (t == null || t.isEmpty()) return;
        JSObject o = new JSObject();
        JSArray a = new JSArray();
        a.put(t);
        o.put("matches", a);
        notifyListeners("partialResults", o);
    }

    private void state(String s) {
        JSObject o = new JSObject();
        o.put("status", s);
        notifyListeners("listeningState", o);
    }

    private void level(double p) {
        JSObject o = new JSObject();
        o.put("peak", p);
        notifyListeners("level", o);
    }

    private void info(int peakPct, int partials, int finals, long ms, double gain, String err, boolean gram) {
        JSObject o = new JSObject();
        o.put("peak", peakPct);
        o.put("partials", partials);
        o.put("finals", finals);
        o.put("ms", ms);
        o.put("gain", gain);
        o.put("err", err == null ? "" : err);
        o.put("gram", gram);
        notifyListeners("voskInfo", o);
    }

    private void prog(String st, int pct, long mb, long total, String msg) {
        JSObject o = new JSObject();
        o.put("state", st);
        o.put("percent", pct);
        o.put("mb", mb);
        o.put("total", total);
        o.put("message", msg == null ? "" : msg);
        notifyListeners("downloadProgress", o);
    }

    private synchronized void ensureModel() throws IOException {
        if (model == null) model = new Model(modelDir().getAbsolutePath());
    }

    /** يوقف حلقة التسجيل الحالية ويستنى لحد ما تخلص (لحد 2.5 ثانية) */
    private void stopLoop(boolean silent) {
        Thread t;
        synchronized (lock) { t = loop; }
        if (silent) quiet = true;
        running = false;
        if (t != null && t != Thread.currentThread()) {
            try { t.join(2500); } catch (InterruptedException ignored) {}
        }
        quiet = false;
    }

    @PluginMethod
    public void available(PluginCall call) {
        JSObject o = new JSObject();
        o.put("available", true);
        call.resolve(o);
    }

    @PluginMethod
    public void requestPermissions(PluginCall call) {
        boolean ok = getContext().checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
        JSObject o = new JSObject();
        o.put("speechRecognition", ok ? "granted" : "denied");
        call.resolve(o);
    }

    @PluginMethod
    public void status(PluginCall call) {
        JSObject o = new JSObject();
        o.put("installed", valid(modelDir()));
        call.resolve(o);
    }

    @PluginMethod
    public void download(PluginCall call) {
        final String url = call.getString("url", "");
        if (url == null || url.isEmpty()) { call.reject("url"); return; }
        cancel = false;
        call.resolve();
        new Thread(() -> dl(url)).start();
    }

    @PluginMethod
    public void cancel(PluginCall call) {
        cancel = true;
        call.resolve();
    }

    @PluginMethod
    public void remove(PluginCall call) {
        stopLoop(true);
        synchronized (this) {
            if (model != null) { try { model.close(); } catch (Exception ignored) {} model = null; }
        }
        deleteRec(root());
        call.resolve();
    }

    @PluginMethod
    public void start(final PluginCall call) {
        if (getContext().checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            call.reject("perm");
            return;
        }
        if (!valid(modelDir())) { call.reject("model"); return; }
        // قائمة العبارات المسموحة (اختيارية) من الـ JS
        final Set<String> phrases = new HashSet<>();
        final JSONArray gj = new JSONArray();
        try {
            JSONArray in = call.getArray("grammar");
            if (in != null) {
                for (int i = 0; i < in.length() && i < 600; i++) {
                    String s = in.optString(i, "").trim();
                    if (!s.isEmpty() && !phrases.contains(s)) { phrases.add(s); gj.put(s); }
                }
            }
        } catch (Exception ignored) {}
        new Thread(() -> {
            AudioRecord ar = null;
            Recognizer rc = null;
            Recognizer gr = null;
            try {
                stopLoop(true);
                ensureModel();
                final int sr = 16000;
                int min = AudioRecord.getMinBufferSize(sr, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT);
                int bytes = Math.max(min * 2, 16384);
                ar = new AudioRecord(MediaRecorder.AudioSource.MIC, sr, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT, bytes);
                if (ar.getState() != AudioRecord.STATE_INITIALIZED) throw new IOException("mic init failed");
                rc = new Recognizer(model, 16000.0f);
                if (gj.length() > 0) {
                    try {
                        gj.put("[unk]");
                        gr = new Recognizer(model, 16000.0f, gj.toString());
                    } catch (Throwable e) {
                        gr = null; // الموديل مش بيدعم grammar → نكمّل بالحر بس
                    }
                }
                ar.startRecording();
                final AudioRecord fa = ar;
                final Recognizer fr = rc;
                final Recognizer fg = gr;
                running = true;
                Thread t = new Thread(() -> runLoop(fa, fr, fg, phrases), "vosk-loop");
                synchronized (lock) { loop = t; }
                t.start();
                call.resolve();
            } catch (Exception e) {
                running = false;
                if (ar != null) { try { ar.release(); } catch (Exception ignored) {} }
                if (rc != null) { try { rc.close(); } catch (Exception ignored) {} }
                if (gr != null) { try { gr.close(); } catch (Exception ignored) {} }
                call.reject(String.valueOf(e.getMessage()));
            }
        }).start();
    }

    @PluginMethod
    public void stop(final PluginCall call) {
        new Thread(() -> {
            stopLoop(false);
            call.resolve();
        }).start();
    }

    /** لو المقيّد طلع جملة من القائمة بالظبط نفضّله، غير كده نستخدم الحر */
    private static String pick(String free, String gram, Set<String> phrases) {
        if (gram != null && !gram.isEmpty() && phrases.contains(gram)) return gram;
        return free == null ? "" : free;
    }

    private void runLoop(AudioRecord ar, Recognizer r, Recognizer g, Set<String> phrases) {
        String acc = "";
        String err = "";
        int peakMax = 0, partials = 0, finals = 0;
        float gain = 1f;
        long t0 = System.currentTimeMillis();
        long lastLvl = 0;
        short[] buf = new short[1600];
        boolean gramUsed = false;
        try {
            while (running) {
                int n = ar.read(buf, 0, buf.length);
                if (n < 0) { err = "read " + n; break; }
                if (n == 0) continue;
                int peak = 0;
                for (int i = 0; i < n; i++) {
                    int a = Math.abs((int) buf[i]);
                    if (a > peak) peak = a;
                }
                if (peak > peakMax) peakMax = peak;
                // رفع تلقائي للصوت الواطي (حد أقصى x8)، وما بيقلّلش الصوت العالي
                if (peak > 150) {
                    float want = Math.min(8f, Math.max(1f, 12000f / peak));
                    gain = gain * 0.7f + want * 0.3f;
                }
                if (gain > 1.01f) {
                    for (int i = 0; i < n; i++) {
                        int v = (int) (buf[i] * gain);
                        if (v > 32767) v = 32767;
                        if (v < -32768) v = -32768;
                        buf[i] = (short) v;
                    }
                }
                long now = System.currentTimeMillis();
                if (now - lastLvl > 120) {
                    lastLvl = now;
                    level(Math.min(1.0, peak / 12000.0));
                }
                boolean a1 = r.acceptWaveForm(buf, n);
                boolean a2 = g != null && g.acceptWaveForm(buf, n);
                if (a1 || a2) {
                    String ft = a1 ? field(r.getResult(), "text") : field(r.getFinalResult(), "text");
                    String gt = g == null ? "" : (a2 ? field(g.getResult(), "text") : field(g.getFinalResult(), "text"));
                    String t = pick(ft, gt, phrases);
                    if (!t.isEmpty()) {
                        if (t.equals(gt)) gramUsed = true;
                        finals++;
                        acc = join(acc, t);
                        emit(acc);
                        break;
                    }
                } else {
                    String p = field(r.getPartialResult(), "partial");
                    if (!p.isEmpty()) {
                        partials++;
                        emit(join(acc, p));
                    }
                }
            }
            String f = field(r.getFinalResult(), "text");
            String gf = g == null ? "" : field(g.getFinalResult(), "text");
            String fin = pick(f, gf, phrases);
            if (!fin.isEmpty() && !acc.endsWith(fin)) {
                if (fin.equals(gf)) gramUsed = true;
                finals++;
                acc = join(acc, fin);
                emit(acc);
            }
        } catch (Exception e) {
            err = String.valueOf(e.getMessage());
        } finally {
            try { ar.stop(); } catch (Exception ignored) {}
            try { ar.release(); } catch (Exception ignored) {}
            try { r.close(); } catch (Exception ignored) {}
            if (g != null) { try { g.close(); } catch (Exception ignored) {} }
            running = false;
        }
        info((int) Math.min(100, peakMax * 100L / 12000), partials, finals, System.currentTimeMillis() - t0, gain, err, gramUsed);
        if (!quiet) state("stopped");
    }

    private void dl(String urlStr) {
        File r = root();
        r.mkdirs();
        File zip = new File(r, "model.zip.part");
        File tmp = new File(r, "tmp");
        try {
            prog("progress", 0, 0, 0, "");
            HttpURLConnection c = (HttpURLConnection) new URL(urlStr).openConnection();
            c.setConnectTimeout(20000);
            c.setReadTimeout(30000);
            c.setInstanceFollowRedirects(true);
            int code = c.getResponseCode();
            if (code != 200) throw new IOException("HTTP " + code);
            long total = c.getContentLengthLong();
            if (total > 0 && r.getUsableSpace() < total * 3) throw new IOException("no space");
            long got = 0;
            int last = -1;
            try (InputStream in = c.getInputStream(); OutputStream out = new FileOutputStream(zip)) {
                byte[] b = new byte[65536];
                int n;
                while ((n = in.read(b)) > 0) {
                    if (cancel) throw new IOException("cancelled");
                    out.write(b, 0, n);
                    got += n;
                    if (total > 0) {
                        int p = (int) (got * 90 / total);
                        if (p != last) {
                            last = p;
                            prog("progress", p, got / 1048576, total / 1048576, "");
                        }
                    }
                }
            }
            prog("extracting", 90, 0, 0, "");
            deleteRec(tmp);
            tmp.mkdirs();
            unzip(zip, tmp);
            File mdl = findRoot(tmp);
            if (mdl == null) throw new IOException("bad model");
            synchronized (this) {
                if (model != null) { try { model.close(); } catch (Exception ignored) {} model = null; }
            }
            File dst = modelDir();
            deleteRec(dst);
            if (!mdl.renameTo(dst)) throw new IOException("move failed");
            deleteRec(tmp);
            zip.delete();
            prog("success", 100, 0, 0, "");
        } catch (Exception e) {
            zip.delete();
            deleteRec(tmp);
            prog("error", 0, 0, 0, String.valueOf(e.getMessage()));
        }
    }

    private void unzip(File zip, File dest) throws IOException {
        String base = dest.getCanonicalPath() + File.separator;
        try (ZipInputStream z = new ZipInputStream(new BufferedInputStream(new FileInputStream(zip)))) {
            ZipEntry e;
            byte[] b = new byte[65536];
            while ((e = z.getNextEntry()) != null) {
                File f = new File(dest, e.getName());
                if (!f.getCanonicalPath().startsWith(base)) throw new IOException("bad zip");
                if (e.isDirectory()) { f.mkdirs(); continue; }
                f.getParentFile().mkdirs();
                try (OutputStream o = new FileOutputStream(f)) {
                    int n;
                    while ((n = z.read(b)) > 0) o.write(b, 0, n);
                }
            }
        }
    }

    private File findRoot(File d) {
        if (valid(d)) return d;
        File[] k = d.listFiles();
        if (k == null) return null;
        for (File f : k) {
            if (f.isDirectory()) {
                File r = findRoot(f);
                if (r != null) return r;
            }
        }
        return null;
    }

    private void deleteRec(File f) {
        if (f == null || !f.exists()) return;
        File[] k = f.listFiles();
        if (k != null) { for (File c : k) deleteRec(c); }
        f.delete();
    }
}
