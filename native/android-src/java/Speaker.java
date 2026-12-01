package com.wsqm1990.ironjourney;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.util.Log;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * The phone's own text-to-speech voice. While it speaks, other apps (the show) are asked to
 * lower their volume for a moment ("ducking") instead of pausing.
 *
 * The voice must speak the app's language: when the phone's default engine has no voice for it
 * (it would read Portuguese with an English voice, fast and with the numbers wrong), Google's
 * engine is used instead when the phone has it. Each sentence is said apart, with a short pause,
 * at a calm speed the person can change in the app.
 */
final class Speaker implements TextToSpeech.OnInitListener {
    private static final String GOOGLE = "com.google.android.tts";
    private static final long PAUSE_MS = 300;
    private static Speaker inst;

    static synchronized Speaker get(Context c) {
        if (inst == null) inst = new Speaker(c.getApplicationContext());
        return inst;
    }

    private final Context ctx;
    private final AudioManager am;
    private final ArrayList<String[]> pending = new ArrayList<>();
    private TextToSpeech tts;
    private boolean ready = false, failed = false, triedGoogle = false;
    private String lang = "en-US", appliedLang = "";
    /* null: the phone's default engine */
    private String engine = null;
    private int langResult = 0;
    private float rate = 0.85f;
    private int counter = 0;
    private String lastId = "";
    private AudioFocusRequest focusReq;
    private final AudioManager.OnAudioFocusChangeListener focusListener = new AudioManager.OnAudioFocusChangeListener() {
        @Override public void onAudioFocusChange(int change) { }
    };

    private Speaker(Context c) {
        ctx = c;
        am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
        init();
    }

    private void init() {
        try {
            ready = false;
            failed = false;
            appliedLang = "";
            tts = engine == null ? new TextToSpeech(ctx, this) : new TextToSpeech(ctx, this, engine);
        } catch (Exception e) {
            failed = true;
            Log.w(IronTimerService.TAG, "tts create failed", e);
        }
    }

    static AudioAttributes attrs() {
        return new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE)
                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                .build();
    }

    @Override
    public synchronized void onInit(int status) {
        ready = status == TextToSpeech.SUCCESS;
        Log.i(IronTimerService.TAG, "tts init status=" + status + " engine=" + engineName());
        if (!ready) {
            /* Google's engine would not start: back to the phone's default */
            if (engine != null) {
                engine = null;
                init();
                return;
            }
            failed = true;
            pending.clear();
            return;
        }
        try {
            tts.setAudioAttributes(attrs());
            tts.setSpeechRate(rate);
            tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override public void onStart(String utteranceId) { }
                @Override public void onDone(String utteranceId) { finished(utteranceId); }
                @Override public void onError(String utteranceId) { finished(utteranceId); }
                @Override public void onStop(String utteranceId, boolean interrupted) { finished(utteranceId); }
            });
        } catch (Exception e) {
            Log.w(IronTimerService.TAG, "tts setup", e);
        }
        applyLang(lang);
        if (!ready) return; /* switching to Google's engine: the pending text waits for it */
        ArrayList<String[]> todo = new ArrayList<>(pending);
        pending.clear();
        for (String[] p : todo) speakNow(p[0], p[1], "1".equals(p[2]));
    }

    synchronized void prepare(String l) {
        if (l != null && l.length() > 0) lang = l;
        if (ready) applyLang(lang);
        else if (failed) init();
    }

    /** 1 = the engine's normal speed; the app sends 0.85 (calm) or 1. */
    synchronized void setRate(float r) {
        if (!(r >= 0.5f && r <= 2f)) return;
        rate = r;
        try { if (ready && tts != null) tts.setSpeechRate(rate); } catch (Exception ignored) { }
    }

    synchronized void say(String text, String l, boolean duck) {
        if (text == null || text.trim().length() == 0) return;
        if (l == null || l.length() == 0) l = lang;
        if (failed) init();
        if (!ready) {
            if (pending.size() < 4) pending.add(new String[]{text, l, duck ? "1" : "0"});
            return;
        }
        speakNow(text, l, duck);
    }

    synchronized void stop() {
        try { if (tts != null && ready) tts.stop(); } catch (Exception ignored) { }
        abandonFocus();
    }

    /** The engine in use, its language support, the engines on the phone: for the app's settings. */
    synchronized JSONObject info(String l) {
        JSONObject r = new JSONObject();
        try {
            r.put("ready", ready);
            r.put("failed", failed);
            r.put("rate", (double) rate);
            if (ready && tts != null) {
                String want = l == null || l.length() == 0 ? lang : l;
                Locale loc = Locale.forLanguageTag(want);
                int a = tts.isLanguageAvailable(loc);
                if (a < 0) a = tts.isLanguageAvailable(new Locale(loc.getLanguage()));
                r.put("lang", want);
                r.put("avail", a);
                r.put("engine", engineName());
                r.put("google", hasEngine(GOOGLE));
                JSONArray es = new JSONArray();
                List<TextToSpeech.EngineInfo> list = tts.getEngines();
                if (list != null) for (TextToSpeech.EngineInfo e : list) es.put(e.name);
                r.put("engines", es);
            }
        } catch (Exception e) {
            Log.w(IronTimerService.TAG, "tts info", e);
        }
        return r;
    }

    synchronized String engineName() {
        if (engine != null) return engine;
        try { return tts == null ? "" : tts.getDefaultEngine(); } catch (Exception e) { return ""; }
    }

    private boolean hasEngine(String pkg) {
        try {
            List<TextToSpeech.EngineInfo> list = tts == null ? null : tts.getEngines();
            if (list != null) for (TextToSpeech.EngineInfo e : list) if (pkg.equals(e.name)) return true;
        } catch (Exception ignored) { }
        return false;
    }

    private void applyLang(String l) {
        if (tts == null || l.equals(appliedLang)) return;
        try {
            Locale loc = Locale.forLanguageTag(l);
            int r = tts.setLanguage(loc);
            if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) {
                r = tts.setLanguage(new Locale(loc.getLanguage()));
            }
            langResult = r;
            Log.i(IronTimerService.TAG, "tts language " + l + " result=" + r + " engine=" + engineName());
            /* no voice for this language here: try Google's engine once, if the phone has it */
            if (r < 0 && !triedGoogle && !GOOGLE.equals(engineName()) && hasEngine(GOOGLE)) {
                triedGoogle = true;
                Log.i(IronTimerService.TAG, "tts switching to Google's engine for " + l);
                try { tts.shutdown(); } catch (Exception ignored) { }
                engine = GOOGLE;
                init();
                return;
            }
            appliedLang = l;
        } catch (Exception e) {
            Log.w(IronTimerService.TAG, "tts language", e);
        }
    }

    private void speakNow(String text, String l, boolean duck) {
        try {
            lang = l;
            applyLang(l);
            if (!ready) {
                if (pending.size() < 4) pending.add(new String[]{text, l, duck ? "1" : "0"});
                return;
            }
            if (duck) requestFocus();
            Bundle params = new Bundle();
            params.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, 1.0f);
            /* one sentence at a time, with a short pause between them */
            String[] parts = text.trim().split("(?<=[.!?\u2026])\\s+");
            int n = ++counter, r = TextToSpeech.SUCCESS;
            for (int k = 0; k < parts.length; k++) {
                String part = parts[k].trim();
                if (part.length() == 0) continue;
                String id = "ij" + n + "_" + k;
                if (k > 0 && Build.VERSION.SDK_INT >= 21) tts.playSilentUtterance(PAUSE_MS, TextToSpeech.QUEUE_ADD, "ijp" + n + "_" + k);
                lastId = id;
                r = tts.speak(part, k == 0 ? TextToSpeech.QUEUE_FLUSH : TextToSpeech.QUEUE_ADD, params, id);
                if (r != TextToSpeech.SUCCESS) break;
            }
            Log.i(IronTimerService.TAG, "speak result=" + r + " rate=" + rate + " text=" + text);
            if (r != TextToSpeech.SUCCESS) abandonFocus();
        } catch (Exception e) {
            Log.w(IronTimerService.TAG, "speak failed", e);
            abandonFocus();
        }
    }

    private synchronized void finished(String utteranceId) {
        if (utteranceId != null && utteranceId.equals(lastId)) abandonFocus();
    }

    @SuppressWarnings("deprecation")
    private void requestFocus() {
        if (am == null) return;
        try {
            if (Build.VERSION.SDK_INT >= 26) {
                if (focusReq == null) {
                    focusReq = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK)
                            .setAudioAttributes(attrs())
                            .setOnAudioFocusChangeListener(focusListener)
                            .build();
                }
                am.requestAudioFocus(focusReq);
            } else {
                am.requestAudioFocus(focusListener, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK);
            }
        } catch (Exception e) {
            Log.w(IronTimerService.TAG, "audio focus", e);
        }
    }

    @SuppressWarnings("deprecation")
    private void abandonFocus() {
        if (am == null) return;
        try {
            if (Build.VERSION.SDK_INT >= 26) { if (focusReq != null) am.abandonAudioFocusRequest(focusReq); }
            else am.abandonAudioFocus(focusListener);
        } catch (Exception ignored) { }
    }
}
