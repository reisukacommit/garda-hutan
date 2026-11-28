function fmtInt(n) {
  if (n == null) return "";
  return Math.round(n).toLocaleString("id-ID");
}

function fmtNum(n) {
  if (n == null) return "";
  const num = Number(n);
  const rounded = Math.round(num * 10) / 10;
  if (Number.isInteger(rounded)) {
    return rounded.toLocaleString("id-ID");
  }
  return rounded.toFixed(1).replace(".", ",");
}

/**
 * Generator narasi deterministik berbasis template dari facts JSON.
 * Digunakan sebagai fallback jika LLM tidak tersedia atau gagal validasi.
 */
export function generateTemplateSummary(facts) {
  const h = facts?.hotspot || {};
  const c = facts?.cuaca || {};
  const topProv = Array.isArray(h.per_provinsi) && h.per_provinsi.length > 0 ? h.per_provinsi[0] : null;
  const maxAqi = c.stasiun_aqi_tertinggi || null;

  let headline = "Pantauan Titik Panas & Cuaca Indonesia";
  if (h.total_24h != null && topProv) {
    const candidate = `${fmtInt(h.total_24h)} Titik Panas Terdeteksi, Terbanyak di ${topProv.provinsi}`;
    headline = candidate.length <= 80 ? candidate : `${fmtInt(h.total_24h)} Titik Panas Aktif 24 Jam Terakhir`;
  } else if (h.total_24h != null) {
    headline = `${fmtInt(h.total_24h)} Titik Panas Terdeteksi dalam 24 Jam Terakhir`;
  }

  const sentences = [];
  if (h.total_24h != null) {
    let s1 = `Dalam 24 jam terakhir terdeteksi ${fmtInt(h.total_24h)} titik panas satelit`;
    if (h.kritis_count != null) {
      s1 += `, termasuk ${fmtInt(h.kritis_count)} titik berdaya api kritis`;
    }
    s1 += ".";
    sentences.push(s1);
  } else {
    sentences.push("Data titik panas satelit NASA FIRMS sedang tidak tersedia saat ini.");
  }

  if (topProv) {
    let s2 = `Sebaran terbanyak berada di ${topProv.provinsi} (${fmtInt(topProv.jumlah)} titik)`;
    if (h.sangat_terkonsentrasi) {
      s2 += " dengan pola yang sangat terkonsentrasi";
    }
    s2 += ".";
    sentences.push(s2);
  }

  if (c.rata_suhu != null && c.jumlah_stasiun_rawan != null) {
    sentences.push(
      `Rata-rata suhu ${fmtNum(c.rata_suhu)} °C dengan ${fmtInt(c.jumlah_stasiun_rawan)} stasiun berisiko tinggi.`
    );
  }

  let ringkasan = sentences.join(" ");
  if (ringkasan.length > 400) {
    ringkasan = sentences.slice(0, 2).join(" ").slice(0, 397) + "...";
  }

  const sorotan = [];

  if (h.total_24h != null) {
    const teks =
      h.delta_persen != null
        ? `Total 24 jam mencapai ${fmtInt(h.total_24h)} titik (${h.delta_persen >= 0 ? "naik" : "turun"} ${fmtNum(Math.abs(h.delta_persen))}% dibanding 24 jam sebelumnya).`
        : `Total 24 jam mencapai ${fmtInt(h.total_24h)} titik panas dengan ${fmtInt(h.kritis_count ?? 0)} titik berdaya api kritis.`;
    const refs = h.delta_persen != null ? ["hotspot.total_24h", "hotspot.delta_persen"] : ["hotspot.total_24h", "hotspot.kritis_count"];
    sorotan.push({ teks, fact_refs: refs });
  } else {
    sorotan.push({
      teks: "Pembaruan titik panas satelit belum tersedia pada siklus ini.",
      fact_refs: ["meta.kualitas_data.firms_status"],
    });
  }

  if (topProv && h.frp_max != null) {
    sorotan.push({
      teks: `${topProv.provinsi} mencatat ${fmtInt(topProv.jumlah)} titik (${fmtNum(topProv.share_nasional_persen)}% nasional), puncak daya api ${fmtNum(h.frp_max)} MW.`,
      fact_refs: ["hotspot.per_provinsi[0].provinsi", "hotspot.per_provinsi[0].jumlah", "hotspot.frp_max"],
    });
  } else if (topProv) {
    sorotan.push({
      teks: `${topProv.provinsi} menjadi wilayah dengan deteksi terbanyak (${fmtInt(topProv.jumlah)} titik).`,
      fact_refs: ["hotspot.per_provinsi[0].provinsi", "hotspot.per_provinsi[0].jumlah"],
    });
  } else {
    sorotan.push({
      teks: "Belum ada konsentrasi titik panas signifikan yang tercatat.",
      fact_refs: ["meta.status_level"],
    });
  }

  if (maxAqi) {
    sorotan.push({
      teks: `AQI tertinggi tercatat di ${maxAqi.nama} sebesar ${fmtInt(maxAqi.us_aqi)} (${maxAqi.kategori}).`,
      fact_refs: ["cuaca.stasiun_aqi_tertinggi.nama", "cuaca.stasiun_aqi_tertinggi.us_aqi"],
    });
  } else if (c.rata_suhu != null) {
    sorotan.push({
      teks: `Suhu rata-rata stasiun pantau berada di ${fmtNum(c.rata_suhu)} °C.`,
      fact_refs: ["cuaca.rata_suhu"],
    });
  } else {
    sorotan.push({
      teks: "Data kualitas udara stasiun telemetri sedang dalam pemulihan.",
      fact_refs: ["meta.kualitas_data.stasiun_online"],
    });
  }

  return {
    headline,
    ringkasan,
    sorotan,
    catatan:
      "Ringkasan ini disusun otomatis dari data satelit dan cuaca; titik panas merupakan indikasi anomali termal, bukan kebakaran terkonfirmasi.",
  };
}
