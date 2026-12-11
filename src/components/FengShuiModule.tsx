import { useMemo, useState } from "react";
import { getCungPhi, type Gender } from "../lib/horoscope";
import {
  findNearestGoodDimensions,
  getCompassReading,
  LOBAN_RULERS,
  measureLoBanAll,
  normalizeDegrees,
  SON_HUONG_24,
  type LoBanKey,
} from "../lib/loban";

const PRESETS: { label: string; cm: number }[] = [
  { label: "Cửa chính 81cm", cm: 81 },
  { label: "Cửa thông phòng 69cm", cm: 69 },
  { label: "Cửa 2 cánh 126cm", cm: 126 },
  { label: "Bàn thờ 127cm", cm: 127 },
  { label: "Bàn thờ 153cm", cm: 153 },
  { label: "Bệ bếp 60cm", cm: 60 },
];

export function FengShuiModule() {
  const [subTab, setSubTab] = useState<"laban" | "loban">("laban");

  // Compass state
  const [degrees, setDegrees] = useState(180);
  const [useBatTrach, setUseBatTrach] = useState(false);
  const [birthYear, setBirthYear] = useState(1990);
  const [gender, setGender] = useState<Gender>("nam");
  const [sensorMsg, setSensorMsg] = useState<string | null>(null);

  // Lo Ban state
  const [cmInput, setCmInput] = useState(81);

  const cungPhi = useMemo(
    () => (useBatTrach ? getCungPhi(birthYear || 1990, gender) : undefined),
    [useBatTrach, birthYear, gender]
  );

  const compassReading = useMemo(
    () => getCompassReading(degrees, cungPhi),
    [degrees, cungPhi]
  );

  const loBanAll = useMemo(() => measureLoBanAll(cmInput), [cmInput]);
  const nearestGood = useMemo(
    () => findNearestGoodDimensions(cmInput, ["52.2", "42.9"]),
    [cmInput]
  );

  const handleSensorRead = async () => {
    setSensorMsg(null);
    if (typeof window === "undefined" || !("DeviceOrientationEvent" in window)) {
      setSensorMsg("Thiết bị hoặc trình duyệt không hỗ trợ cảm biến la bàn. Vui lòng kéo thanh trượt độ.");
      return;
    }
    try {
      const devEvt = window.DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<"granted" | "denied">;
      };
      if (typeof devEvt.requestPermission === "function") {
        const res = await devEvt.requestPermission();
        if (res !== "granted") {
          setSensorMsg("Quyền truy cập cảm biến hướng chưa được cấp.");
          return;
        }
      }
      const onOrient = (evt: DeviceOrientationEvent) => {
        const webkitHeading = (evt as DeviceOrientationEvent & { webkitCompassHeading?: number })
          .webkitCompassHeading;
        if (typeof webkitHeading === "number") {
          setDegrees(normalizeDegrees(webkitHeading));
          setSensorMsg("Đã đọc hướng từ cảm biến thiết bị.");
          window.removeEventListener("deviceorientation", onOrient);
        } else if (typeof evt.alpha === "number") {
          setDegrees(normalizeDegrees(360 - evt.alpha));
          setSensorMsg("Đã đọc góc xoay từ cảm biến thiết bị.");
          window.removeEventListener("deviceorientation", onOrient);
        }
      };
      window.addEventListener("deviceorientation", onOrient, { once: true });
      setSensorMsg("Đang chờ tín hiệu cảm biến (trên máy tính để bàn có thể không có từ kế).");
    } catch {
      setSensorMsg("Không thể kích hoạt cảm biến hướng trên thiết bị này.");
    }
  };

  return (
    <section aria-labelledby="phong-thuy-heading">
      <div className="page-intro">
        <div>
          <h1 id="phong-thuy-heading" className="page-heading">
            Phong Thủy: La Bàn &amp; Thước Lỗ Ban
          </h1>
          <p className="section-lead">
            Tra cứu La bàn 24 sơn hướng kết hợp Bát Trạch và đo kích thước chuẩn theo 3 loại Thước Lỗ Ban (52.2cm, 42.9cm, 38.8cm).
          </p>
        </div>
      </div>

      <div className="subtabs" role="tablist" aria-label="Công cụ phong thủy">
        <button
          type="button"
          role="tab"
          aria-selected={subTab === "laban"}
          className="subtab-btn"
          onClick={() => setSubTab("laban")}
        >
          La Bàn 24 Sơn Hướng
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === "loban"}
          className="subtab-btn"
          onClick={() => setSubTab("loban")}
        >
          Thước Lỗ Ban 3 Loại
        </button>
      </div>

      {subTab === "laban" ? (
        <div className="compass-layout">
          <article className="card compass-svg-wrap">
            <svg
              role="img"
              aria-label={`La bàn 24 sơn hướng đang chỉ ${compassReading.degrees} độ, hướng ${compassReading.sonInfo.huong}, sơn ${compassReading.sonInfo.son}`}
              viewBox="0 0 340 340"
              width="320"
              height="320"
            >
              <title>La bàn 24 Sơn Hướng Lịch Việt Nam</title>
              <circle cx="170" cy="170" r="160" fill="#FBF7F0" stroke="#C5932C" strokeWidth="3" />
              <circle cx="170" cy="170" r="130" fill="#FFFFFF" stroke="#E5D8C5" strokeWidth="1.5" />
              <circle cx="170" cy="170" r="95" fill="#FAF4EA" stroke="#E5C378" strokeWidth="1.2" />

              {/* Rotating dial */}
              <g transform={`rotate(${-compassReading.degrees} 170 170)`}>
                {SON_HUONG_24.map((s) => {
                  const rad = ((s.centerDeg - 90) * Math.PI) / 180;
                  const tickR1 = 132;
                  const tickR2 = s.index % 3 === 0 ? 156 : 148;
                  const labelR = 142;
                  const x1 = 170 + tickR1 * Math.cos(rad);
                  const y1 = 170 + tickR1 * Math.sin(rad);
                  const x2 = 170 + tickR2 * Math.cos(rad);
                  const y2 = 170 + tickR2 * Math.sin(rad);
                  const tx = 170 + labelR * Math.cos(rad);
                  const ty = 170 + labelR * Math.sin(rad);
                  const isActive = s.index === compassReading.sonInfo.index;
                  return (
                    <g key={s.son}>
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={isActive ? "#A61C1C" : "#D4C0A4"}
                        strokeWidth={isActive ? 2.4 : 1}
                      />
                      <text
                        x={tx}
                        y={ty}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="10"
                        fontWeight={isActive ? "700" : "600"}
                        fill={isActive ? "#A61C1C" : "#1F1815"}
                        transform={`rotate(${s.centerDeg} ${tx} ${ty})`}
                      >
                        {s.son}
                      </text>
                    </g>
                  );
                })}
                {/* Cardinal markers */}
                {[
                  { label: "BẮC", deg: 0, color: "#15523E" },
                  { label: "ĐÔNG", deg: 90, color: "#1F1815" },
                  { label: "NAM", deg: 180, color: "#A61C1C" },
                  { label: "TÂY", deg: 270, color: "#1F1815" },
                ].map((c) => {
                  const rad = ((c.deg - 90) * Math.PI) / 180;
                  const cx = 170 + 112 * Math.cos(rad);
                  const cy = 170 + 112 * Math.sin(rad);
                  return (
                    <text
                      key={c.label}
                      x={cx}
                      y={cy}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize="11"
                      fontWeight="700"
                      fill={c.color}
                      transform={`rotate(${c.deg} ${cx} ${cy})`}
                    >
                      {c.label}
                    </text>
                  );
                })}
              </g>

              {/* Fixed top reading needle */}
              <polygon points="170,10 163,34 177,34" fill="#A61C1C" />
              <line x1="170" y1="34" x2="170" y2="95" stroke="#A61C1C" strokeWidth="2.2" strokeDasharray="4 3" />
              <circle cx="170" cy="170" r="38" fill="#A61C1C" stroke="#E5C378" strokeWidth="2.5" />
              <text x="170" y="166" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="700">
                {compassReading.degrees}°
              </text>
              <text x="170" y="185" textAnchor="middle" fill="#F9EED2" fontSize="11" fontWeight="600">
                {compassReading.sonInfo.son}
              </text>
            </svg>
          </article>

          <article className="card" style={{ display: "grid", gap: 16 }}>
            <div className="card-header">
              <h2 className="section-title">Điều Chỉnh &amp; Luận Giải Hướng</h2>
              <button type="button" className="btn btn-sm btn-gold" onClick={handleSensorRead}>
                Đọc cảm biến thiết bị
              </button>
            </div>

            {sensorMsg && (
              <p style={{ fontSize: "0.86rem", color: "var(--ink-secondary)" }}>{sensorMsg}</p>
            )}

            <div className="filters-bar">
              <div className="field-group">
                <label className="field-label" htmlFor="compass-range">
                  Kéo góc độ (0° – 359°)
                </label>
                <input
                  id="compass-range"
                  type="range"
                  min={0}
                  max={359.5}
                  step={0.5}
                  value={compassReading.degrees}
                  onChange={(e) => setDegrees(Number(e.target.value))}
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="compass-deg-input">
                  Nhập độ chính xác
                </label>
                <input
                  id="compass-deg-input"
                  className="input"
                  type="number"
                  min={0}
                  max={360}
                  step={0.5}
                  value={compassReading.degrees}
                  onChange={(e) => setDegrees(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="info-kv-list">
              <div className="info-kv-row">
                <span className="info-kv-key">Sơn hướng hiện tại</span>
                <span className="info-kv-val">
                  Sơn {compassReading.sonInfo.son} ({compassReading.sonInfo.startDeg}° – {compassReading.sonInfo.endDeg}°)
                </span>
              </div>
              <div className="info-kv-row">
                <span className="info-kv-key">Phương vị &amp; Tọa hướng</span>
                <span className="info-kv-val">
                  Hướng {compassReading.sonInfo.huong} · Tọa {compassReading.toa}
                </span>
              </div>
              <div className="info-kv-row">
                <span className="info-kv-key">Quẻ Bát Quái &amp; Ngũ hành</span>
                <span className="info-kv-val">
                  Quẻ {compassReading.sonInfo.batQuai} ({compassReading.sonInfo.element})
                </span>
              </div>
            </div>

            <div style={{ paddingTop: 10, borderTop: "1px dashed var(--border-strong)", display: "grid", gap: 10 }}>
              <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={useBatTrach}
                  onChange={(e) => setUseBatTrach(e.target.checked)}
                />
                <span>Đối chiếu hợp mệnh Bát Trạch theo tuổi gia chủ</span>
              </label>

              {useBatTrach && (
                <div className="filters-bar">
                  <div className="field-group">
                    <label className="field-label" htmlFor="compass-birth">Năm sinh</label>
                    <input
                      id="compass-birth"
                      className="input"
                      type="number"
                      min={1920}
                      max={2026}
                      value={birthYear}
                      onChange={(e) => setBirthYear(Number(e.target.value))}
                    />
                  </div>
                  <div className="field-group">
                    <label className="field-label" htmlFor="compass-gender">Giới tính</label>
                    <select
                      id="compass-gender"
                      className="select"
                      value={gender}
                      onChange={(e) => setGender(e.target.value as Gender)}
                    >
                      <option value="nam">Nam</option>
                      <option value="nu">Nữ</option>
                    </select>
                  </div>
                </div>
              )}

              {compassReading.batTrachMatch && cungPhi && (
                <div
                  className={`badge ${
                    compassReading.batTrachMatch.isGood ? "badge-cat" : "badge-danger"
                  }`}
                  style={{ borderRadius: "var(--radius-sm)", padding: "8px 12px" }}
                >
                  Cung {cungPhi.cung} ({cungPhi.nhom}) với hướng {compassReading.sonInfo.huong}:{" "}
                  <strong>{compassReading.batTrachMatch.label}</strong>
                </div>
              )}
            </div>
          </article>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 18 }}>
          <article className="card">
            <div className="filters-bar">
              <div className="field-group">
                <label className="field-label" htmlFor="loban-cm">
                  Kích thước cần đo (cm)
                </label>
                <input
                  id="loban-cm"
                  className="input"
                  type="number"
                  min={1}
                  max={1000}
                  step={0.1}
                  value={cmInput}
                  onChange={(e) => setCmInput(Math.max(0, Number(e.target.value)))}
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="loban-mm">
                  Quy đổi milimét (mm)
                </label>
                <input
                  id="loban-mm"
                  className="input"
                  type="number"
                  min={10}
                  max={10000}
                  step={1}
                  value={Math.round(cmInput * 10)}
                  onChange={(e) => setCmInput(Math.max(0, Number(e.target.value) / 10))}
                />
              </div>

              <div className="field-group">
                <span className="field-label">Gợi ý kích thước Đại Cát (52.2 &amp; 42.9)</span>
                <div className="tag-row">
                  {nearestGood.smaller !== null && (
                    <button
                      type="button"
                      className="btn btn-sm btn-gold"
                      onClick={() => setCmInput(nearestGood.smaller!)}
                    >
                      {nearestGood.smaller} cm
                    </button>
                  )}
                  {nearestGood.larger !== null && (
                    <button
                      type="button"
                      className="btn btn-sm btn-gold"
                      onClick={() => setCmInput(nearestGood.larger!)}
                    >
                      {nearestGood.larger} cm
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="tag-row" style={{ marginTop: 12 }}>
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setCmInput(p.cm)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </article>

          {(["52.2", "42.9", "38.8"] as LoBanKey[]).map((key) => {
            const def = LOBAN_RULERS[key];
            const reading = loBanAll[key];
            return (
              <article key={key} className="card" style={{ display: "grid", gap: 10 }}>
                <div className="card-header" style={{ marginBottom: 4 }}>
                  <div>
                    <h2 className="section-title">{reading.title}</h2>
                    <p className="section-lead">{reading.subtitle}</p>
                  </div>
                  <span className={`badge ${reading.isGood ? "badge-cat" : "badge-danger"}`}>
                    {reading.isGood ? "CÁT (TỐT)" : "HUNG (TRÁNH)"} · {reading.cungLon} ({reading.cungNho})
                  </span>
                </div>

                <div className="loban-track" aria-label={`Dải cung thước ${def.cycleCm}cm`}>
                  <div
                    className="loban-bar"
                    style={{
                      gridTemplateColumns: `repeat(${def.cungList.length}, minmax(0, 1fr))`,
                    }}
                  >
                    {def.cungList.map((cung, idx) => (
                      <div
                        key={`${key}-${cung.name}`}
                        className={`loban-seg ${cung.isGood ? "is-cat" : "is-hung"} ${
                          idx === reading.cungIndex ? "is-active" : ""
                        }`}
                      >
                        {cung.name}
                      </div>
                    ))}
                  </div>
                </div>

                <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)" }}>
                  <strong>Giải nghĩa cung {reading.cungLon} — {reading.cungNho}:</strong>{" "}
                  {reading.meaning}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
