package com.bojosolutions.doomedcombat3d;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebView;
import androidx.coordinatorlayout.widget.CoordinatorLayout;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.ads.*;
import com.google.android.gms.ads.interstitial.InterstitialAd;
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback;
import com.google.android.gms.ads.rewarded.RewardedAd;
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback;
import com.google.android.ump.*;

import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

/** Android-only ads. All requests are gated by UMP; debug IDs are build-time constants. */
@CapacitorPlugin(name = "BojoAds")
public final class BojoAds extends Plugin {
    private static final long MIN_GAP_MS = 60000;
    private static final long RETRY_MS = 30000;
    private final Handler main = new Handler(Looper.getMainLooper());
    private final Set<String> matchIds = new HashSet<>();
    private String screen = "title", latestMatch = "";
    private int completedMatches = 0, lastShownMatchCount = 0;
    private long lastInterstitialWallMs = 0L, lastShownElapsedMs = -1L;
    private final long launchElapsedMs = SystemClock.elapsedRealtime();
    private ConsentInformation consent;
    private boolean consentStarted, consentUpdated, consentSettled, consentShowing;
    private boolean initializationStarted, initialized, foreground = true, destroyed, fullscreen;
    private boolean interstitialLoading, rewardedLoading, bannerLoaded;
    private long nextInterstitialLoad, nextRewardedLoad, nextBannerLoad;
    private AdView banner;
    private InterstitialAd interstitial;
    private RewardedAd rewarded;

    private Activity activity() { return getActivity(); }
    private void ui(Runnable action) { main.post(() -> { if (!destroyed && activity() != null && !activity().isFinishing()) action.run(); }); }
    private boolean menuScreen() { return "title".equals(screen) || "select".equals(screen) || "towers".equals(screen) || "tower".equals(screen) || "shop".equals(screen); }
    private boolean permitted() { return consentSettled && !consentShowing && consent != null && consent.canRequestAds(); }
    private boolean ready() { return initialized && permitted(); }
    private boolean privacyRequired() { return consent != null && consent.getPrivacyOptionsRequirementStatus() == ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED; }
    private boolean rewardAvailable() { return ready() && rewarded != null && !fullscreen && foreground; }
    private JSObject status() {
        JSObject result = new JSObject();
        result.put("rewardedReady", rewardAvailable());
        result.put("privacyRequired", privacyRequired());
        result.put("bannerVisible", banner != null && banner.getVisibility() == View.VISIBLE);
        result.put("interstitialReady", ready() && interstitial != null);
        result.put("consentCanRequestAds", permitted());
        result.put("fullscreen", fullscreen || consentShowing);
        return result;
    }
    private void publish() { notifyListeners("status", status()); }
    private void initializeOnce() {
        if (!permitted() || initializationStarted) return;
        initializationStarted = true;
        new Thread(() -> MobileAds.initialize(activity(), ignored -> ui(() -> {
            initialized = true;
            preload();
            applyBanner();
            publish();
        })), "bojo-gma-init").start();
    }
    private void settleConsent() {
        consentShowing = false;
        consentSettled = true;
        if (permitted()) { initializeOnce(); preload(); applyBanner(); }
        else { interstitial = null; rewarded = null; disposeBanner(); }
        publish();
    }
    private void maybeConsentForm() {
        if (!consentUpdated || consentSettled || consentShowing || !menuScreen() || !foreground) return;
        consentShowing = true;
        UserMessagingPlatform.loadAndShowConsentFormIfRequired(activity(), error -> ui(this::settleConsent));
    }
    private void startConsent() {
        if (consentStarted) return;
        consentStarted = true;
        consent = UserMessagingPlatform.getConsentInformation(activity());
        lastInterstitialWallMs = activity().getSharedPreferences("bojo_ads_rate", Context.MODE_PRIVATE).getLong("last_interstitial_wall", 0L);
        ConsentRequestParameters params = new ConsentRequestParameters.Builder().build();
        consent.requestConsentInfoUpdate(activity(), params, () -> ui(() -> {
            consentUpdated = true;
            maybeConsentForm();
        }), error -> ui(this::settleConsent));
    }

    @PluginMethod public void initialize(PluginCall call) {
        ui(() -> { startConsent(); call.resolve(status()); });
    }
    @PluginMethod public void getStatus(PluginCall call) {
        ui(() -> { preload(); applyBanner(); maybeConsentForm(); call.resolve(status()); });
    }
    @PluginMethod public void setScreen(PluginCall call) {
        ui(() -> {
            String requested = call.getString("screen", "fight");
            screen = Arrays.asList("title","select","towers","tower","shop","fight","results").contains(requested) ? requested : "fight";
            maybeConsentForm();
            applyBanner();
            preload();
            call.resolve(status());
        });
    }

    private void preload() {
        if (!ready() || fullscreen || !foreground) return;
        long now = SystemClock.elapsedRealtime();
        if (interstitial == null && !interstitialLoading && now >= nextInterstitialLoad) {
            interstitialLoading = true;
            InterstitialAd.load(activity(), BuildConfig.INTERSTITIAL_ID, new AdRequest.Builder().build(), new InterstitialAdLoadCallback() {
                @Override public void onAdLoaded(InterstitialAd ad) { ui(() -> {
                    interstitialLoading = false;
                    interstitial = permitted() ? ad : null;
                    publish();
                }); }
                @Override public void onAdFailedToLoad(LoadAdError error) { ui(() -> {
                    interstitialLoading = false; nextInterstitialLoad = SystemClock.elapsedRealtime() + RETRY_MS; publish();
                }); }
            });
        }
        if (rewarded == null && !rewardedLoading && now >= nextRewardedLoad) {
            rewardedLoading = true;
            RewardedAd.load(activity(), BuildConfig.REWARDED_ID, new AdRequest.Builder().build(), new RewardedAdLoadCallback() {
                @Override public void onAdLoaded(RewardedAd ad) { ui(() -> {
                    rewardedLoading = false;
                    rewarded = permitted() ? ad : null;
                    publish();
                }); }
                @Override public void onAdFailedToLoad(LoadAdError error) { ui(() -> {
                    rewardedLoading = false; nextRewardedLoad = SystemClock.elapsedRealtime() + RETRY_MS; publish();
                }); }
            });
        }
    }
    /** Separate native footer. The WebView never covers the AdView, nor vice versa. */
    private void applyBanner() {
        boolean shouldShow = ready() && menuScreen() && foreground && !fullscreen && !consentShowing;
        if (!shouldShow) {
            setFooterVisible(false);
            return;
        }
        if (banner == null && SystemClock.elapsedRealtime() >= nextBannerLoad) createBanner();
        setFooterVisible(bannerLoaded);
    }
    private void createBanner() {
        WebView webView = getBridge().getWebView();
        if (!(webView.getParent() instanceof CoordinatorLayout)) return;
        CoordinatorLayout root = (CoordinatorLayout) webView.getParent();
        if (root.getWidth() > 0 && root.getWidth() < AdSize.BANNER.getWidthInPixels(activity())) return;
        AdView view = new AdView(activity());
        view.setAdSize(AdSize.BANNER); // 320x50dp: compact native landscape footer.
        view.setAdUnitId(BuildConfig.BANNER_ID);
        CoordinatorLayout.LayoutParams p = new CoordinatorLayout.LayoutParams(
            AdSize.BANNER.getWidthInPixels(activity()), AdSize.BANNER.getHeightInPixels(activity()));
        p.gravity = Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL;
        view.setVisibility(View.GONE);
        root.addView(view, p);
        banner = view;
        view.setAdListener(new AdListener() {
            @Override public void onAdLoaded() { ui(() -> {
                if (banner != view) return;
                bannerLoaded = true;
                applyBanner();
                publish();
            }); }
            @Override public void onAdFailedToLoad(LoadAdError error) { ui(() -> {
                if (banner != view) return;
                disposeBanner();
                nextBannerLoad = SystemClock.elapsedRealtime() + RETRY_MS;
                publish();
            }); }
        });
        view.loadAd(new AdRequest.Builder().build());
    }
    private void setFooterVisible(boolean visible) {
        WebView webView = getBridge().getWebView();
        ViewGroup.LayoutParams params = webView.getLayoutParams();
        if (!(params instanceof CoordinatorLayout.LayoutParams)) return;
        CoordinatorLayout.LayoutParams wp = (CoordinatorLayout.LayoutParams) params;
        int reserve = visible && banner != null ? AdSize.BANNER.getHeightInPixels(activity()) : 0;
        if (wp.bottomMargin != reserve) {
            wp.bottomMargin = reserve;
            webView.setLayoutParams(wp);
        }
        if (banner != null && banner.getVisibility() != (visible ? View.VISIBLE : View.GONE)) {
            banner.setVisibility(visible ? View.VISIBLE : View.GONE);
            if (visible) banner.resume(); else banner.pause();
        }
    }
    private void disposeBanner() {
        setFooterVisible(false);
        if (banner != null) {
            if (banner.getParent() instanceof ViewGroup) ((ViewGroup)banner.getParent()).removeView(banner);
            banner.destroy(); banner = null; bannerLoaded = false;
        }
    }

    @PluginMethod public void matchCompleted(PluginCall call) {
        ui(() -> {
            String id = call.getString("id", "");
            String mode = call.getString("mode", "");
            // Only the completed, non-training match callback can increment the count.
            if ("results".equals(screen) && !id.isEmpty() && id.length() <= 120 &&
                Arrays.asList("versus","quick","ladder","survival").contains(mode) && matchIds.add(id)) {
                latestMatch = id;
                completedMatches++;
            }
            call.resolve();
        });
    }
    @PluginMethod public void showInterstitial(PluginCall call) {
        ui(() -> {
            long now = System.currentTimeMillis();
            long elapsed = SystemClock.elapsedRealtime();
            boolean gap = lastShownElapsedMs >= 0 ? elapsed - lastShownElapsedMs >= MIN_GAP_MS :
                (lastInterstitialWallMs == 0 || now - lastInterstitialWallMs >= MIN_GAP_MS ||
                 (now < lastInterstitialWallMs && elapsed - launchElapsedMs >= MIN_GAP_MS));
            boolean eligible = "results".equals(screen) && latestMatch.equals(call.getString("id", "")) &&
                completedMatches >= 2 && completedMatches - lastShownMatchCount >= 2 &&
                gap &&
                ready() && foreground && !fullscreen && interstitial != null;
            if (!eligible) { call.resolve(new JSObject().put("shown", false)); return; }
            InterstitialAd ad = interstitial; interstitial = null; fullscreen = true;
            setFooterVisible(false); publish();
            ad.setFullScreenContentCallback(new FullScreenContentCallback() {
                private boolean resolved = false, shown = false;
                private void finish() {
                    if (resolved) return; resolved = true;
                    fullscreen = false; call.resolve(new JSObject().put("shown", shown));
                    preload(); applyBanner(); publish();
                }
                @Override public void onAdShowedFullScreenContent() {
                    shown = true;
                    lastShownMatchCount = completedMatches;
                    lastShownElapsedMs = SystemClock.elapsedRealtime();
                    lastInterstitialWallMs = System.currentTimeMillis();
                    activity().getSharedPreferences("bojo_ads_rate", Context.MODE_PRIVATE)
                        .edit().putLong("last_interstitial_wall", lastInterstitialWallMs).apply();
                }
                @Override public void onAdDismissedFullScreenContent() { finish(); }
                @Override public void onAdFailedToShowFullScreenContent(AdError error) { finish(); }
            });
            ad.show(activity());
        });
    }

    @PluginMethod public void showRewardedAd(PluginCall call) {
        ui(() -> {
            if (!(menuScreen() || "results".equals(screen)) || !rewardAvailable()) {
                call.resolve(new JSObject().put("completed", false).put("rewardEarned", false)); return;
            }
            RewardedAd ad = rewarded; rewarded = null; fullscreen = true;
            setFooterVisible(false); publish();
            final boolean[] earned = {false};
            ad.setFullScreenContentCallback(new FullScreenContentCallback() {
                private boolean resolved = false;
                private void finish(boolean dismissed) {
                    if (resolved) return; resolved = true;
                    boolean grant = dismissed && earned[0];
                    fullscreen = false;
                    call.resolve(new JSObject().put("completed", grant).put("rewardEarned", grant));
                    preload(); applyBanner(); publish();
                }
                @Override public void onAdDismissedFullScreenContent() { finish(true); }
                @Override public void onAdFailedToShowFullScreenContent(AdError e) { finish(false); }
            });
            // Sole authority for a reward is the SDK's onUserEarnedReward callback.
            ad.show(activity(), rewardItem -> earned[0] = true);
        });
    }
    @PluginMethod public void privacyOptions(PluginCall call) {
        ui(() -> {
            if (!privacyRequired() || fullscreen || !menuScreen()) { call.resolve(status()); return; }
            consentShowing = true; disposeBanner(); rewarded = null; interstitial = null;
            UserMessagingPlatform.showPrivacyOptionsForm(activity(), error -> ui(() -> {
                settleConsent(); call.resolve(status());
            }));
        });
    }
    @PluginMethod public void openPrivacyPolicy(PluginCall call) {
        ui(() -> {
            try {
                activity().startActivity(new Intent(Intent.ACTION_VIEW,
                    Uri.parse("https://bojo2025.github.io/doomed-combat-3d-prototype/privacy.html")));
                call.resolve();
            } catch (Exception error) { call.reject("Unable to open browser"); }
        });
    }
    @Override protected void handleOnPause() { foreground = false; setFooterVisible(false); }
    @Override protected void handleOnResume() { foreground = true; applyBanner(); preload(); maybeConsentForm(); publish(); }
    @Override protected void handleOnDestroy() {
        destroyed = true; main.removeCallbacksAndMessages(null); disposeBanner();
        rewarded = null; interstitial = null;
    }
}
