package com.habitmentality.app;

import android.Manifest;
import android.content.pm.PackageManager;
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
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;
import org.json.JSONObject;
import org.vosk.Model;
import org.vosk.Recognizer;
import org.vosk.android.RecognitionListener;
import org.vosk.android.SpeechService;

/**
 * تعرّف على الكلام بدون إنترنت (Vosk). الموديل العربي بيتنزّل مرة واحدة من داخل التطبيق
 * إلى filesDir/vosk/ar (مش جوه الـ APK). نفس أسماء أحداث بلجن OfflineSpeech:
 * partialResults {matches:[text]} و listeningState {status:'stopped'}.
 */
@CapacitorPlugin(name = "VoskSpeech")
public class VoskSpeechPlugin extends Plugin {
    private Model model;
    private SpeechService svc;
    private volatile boolean cancel = false;
    private String acc = "";
    private boolean ended = false;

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

    private void closeSvc() {
        SpeechService s;
        synchronized (this) { s = svc; svc = null; }
        if (s == null) return;
        try { s.stop(); } catch (Exception ignored) {}
        try { Thread.sleep(200); } catch (InterruptedException ignored) {}
        try { s.shutdown(); } catch (Exception ignored) {}
    }

    private void finishSoon() {
        synchronized (this) {
            if (ended) return;
            ended = true;
        }
        new Thread(() -> {
            closeSvc();
            state("stopped");
        }).start();
    }

    private final RecognitionListener lis = new RecognitionListener() {
        @Override public void onPartialResult(String h) { emit(join(acc, field(h, "partial"))); }
        @Override public void onResult(String h) {
            String t = field(h, "text");
            if (!t.isEmpty()) { acc = join(acc, t); emit(acc); finishSoon(); }
        }
        @Override public void onFinalResult(String h) {
            String t = field(h, "text");
            if (!t.isEmpty()) { acc = join(acc, t); emit(acc); }
            finishSoon();
        }
        @Override public void onError(Exception e) { finishSoon(); }
        @Override public void onTimeout() { finishSoon(); }
    };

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
        closeSvc();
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
        new Thread(() -> {
            try {
                closeSvc();
                ensureModel();
                Recognizer r = new Recognizer(model, 16000.0f);
                SpeechService s = new SpeechService(r, 16000.0f);
                synchronized (this) { acc = ""; ended = false; svc = s; }
                if (!s.startListening(lis)) { closeSvc(); call.reject("busy"); return; }
                call.resolve();
            } catch (Exception e) {
                call.reject(String.valueOf(e.getMessage()));
            }
        }).start();
    }

    @PluginMethod
    public void stop(final PluginCall call) {
        new Thread(() -> {
            SpeechService s;
            synchronized (this) { s = svc; }
            try { if (s != null) s.stop(); } catch (Exception ignored) {}
            call.resolve();
            try { Thread.sleep(1000); } catch (InterruptedException ignored) {}
            finishSoon();
        }).start();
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
