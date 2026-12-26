package app.consegne;

import android.annotation.SuppressLint;
import android.content.Context;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.text.TextUtils;
import android.view.Gravity;
import android.view.View;
import android.widget.LinearLayout;
import android.widget.TextView;
import org.json.JSONObject;

/** 2.1: la prossima consegna sempre in vista, SOTTO la pagina (la pagina si accorcia): non copre mai niente, in nessuna schermata. */
@SuppressLint("ViewConstructor")
final class CarBar extends LinearLayout {
  interface Tap { void on(String k); }
  private final TextView title, sub, nav, tel, end; private final Tap tap; String navUrl = "", phone = "";
  private int dp(float v) { return Math.round(v * getResources().getDisplayMetrics().density); }
  private static GradientDrawable box(int color, int r, int line) { GradientDrawable g = new GradientDrawable(); g.setColor(color); g.setCornerRadius(r); if (line != 0) g.setStroke(3, line); return g; }

  CarBar(Context c, Tap t) {
    super(c); tap = t; setOrientation(HORIZONTAL); setGravity(Gravity.CENTER_VERTICAL); setBackgroundColor(0xFF21140A); setPadding(dp(8), dp(7), dp(8), dp(7)); setVisibility(GONE);
    LinearLayout x = new LinearLayout(c); x.setOrientation(VERTICAL); x.setGravity(Gravity.CENTER_VERTICAL); x.setPadding(dp(9), 0, dp(9), 0); x.setBackground(box(0xFFFFD23F, dp(17), 0)); x.setOnClickListener(v -> tap.on("open"));
    title = text(c, 17f, 0xFF21140A, true); sub = text(c, 14.5f, 0xFF4A3410, true); title.setEllipsize(TextUtils.TruncateAt.MIDDLE); sub.setEllipsize(TextUtils.TruncateAt.END); /* il civico resta sempre visibile */ x.addView(title); x.addView(sub); addView(x, new LayoutParams(0, -1, 1));
    nav = btn(c, "🧭", 0xFF1F8F50, "nav"); tel = btn(c, "📞", 0xFF175CD3, "tel"); end = btn(c, "✕", 0xFF4A3420, "end"); ((LayoutParams) end.getLayoutParams()).width = dp(36); end.setTextSize(17); end.setTextColor(0xFFF3DFB8);
  }
  private TextView text(Context c, float sp, int color, boolean bold) { TextView v = new TextView(c); v.setTextSize(android.util.TypedValue.COMPLEX_UNIT_DIP, sp); v.setTextColor(color); v.setMaxLines(1); v.setHorizontallyScrolling(false); if (bold) v.setTypeface(Typeface.create("sans-serif", Typeface.BOLD)); v.setTextDirection(View.TEXT_DIRECTION_LOCALE); return v; }
  private TextView btn(Context c, String t, int color, String k) {
    TextView v = new TextView(c); v.setText(t); v.setTextSize(android.util.TypedValue.COMPLEX_UNIT_DIP, 25); v.setTextColor(Color.WHITE); v.setGravity(Gravity.CENTER); v.setBackground(box(color, dp(17), 0)); v.setOnClickListener(z -> { z.performHapticFeedback(android.view.HapticFeedbackConstants.VIRTUAL_KEY); tap.on(k); });
    LayoutParams p = new LayoutParams(dp(56), -1); p.setMarginStart(dp(6)); addView(v, p); return v;
  }
  int high() { return dp(72); }

  /** Dati dalla pagina: solo testo, un indirizzo di mappe e un numero. */
  void set(JSONObject o) {
    boolean it = "it".equals(o.optString("lang", "it")); int n = o.optInt("n"); setLayoutDirection(it ? LAYOUT_DIRECTION_LTR : LAYOUT_DIRECTION_RTL);
    String name = o.optString("name").trim(), addr = o.optString("addr").trim(), sum = o.optString("sum").trim(), when = o.optString("when").trim();
    title.setText(n == 0 ? (it ? "🚗 Modalità auto" : "🚗 وضع العربية") : "📍 " + (addr.isEmpty() ? name : addr));
    sub.setText(n == 0 ? (it ? "Nessuna consegna per ora" : "مفيش توصيلات دلوقتي") : (n > 1 ? "1/" + n + " · " : "") + (when.isEmpty() ? "" : when + " · ") + sum + (name.isEmpty() ? "" : " · " + name));
    navUrl = o.optString("nav"); phone = o.optString("tel").replaceAll("[^\\d+]", ""); nav.setVisibility(n > 0 && navUrl.startsWith("https://") ? VISIBLE : GONE); tel.setVisibility(n > 0 && phone.length() > 4 ? VISIBLE : GONE);
    nav.setContentDescription(it ? "Portami lì" : "وصّلني"); tel.setContentDescription(it ? "Chiama" : "اتصل"); end.setContentDescription(it ? "Chiudi modalità auto" : "اقفل وضع العربية");
  }
}
