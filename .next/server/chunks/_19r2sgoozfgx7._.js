module.exports=[32336,a=>{"use strict";var e=a.i(47909),n=a.i(74017),t=a.i(96250),i=a.i(59756),r=a.i(61916),s=a.i(74677),l=a.i(69741),u=a.i(16795),o=a.i(87718),d=a.i(95169),p=a.i(47587),k=a.i(66012),m=a.i(70101),g=a.i(26937),h=a.i(10372),c=a.i(93695),b=a.i(9580);a.i(52474);var w=a.i(220);let S=new e.AppRouteRouteModule({definition:{kind:n.f.APP_ROUTE,page:"/api/chat/route",pathname:"/api/chat",filename:"route",bundlePath:""},distDir:".next",relativeProjectDir:"",resolvedPagePath:"[project]/src/app/api/chat/route.js",nextConfigOutput:"",userland:()=>a.r(6193),...{}}),{workAsyncStorage:f,workUnitAsyncStorage:A,serverHooks:P}=S;async function R(a,e,n){n.requestMeta&&(0,i.R)(a,n.requestMeta),S.isDev&&(0,i.i)(a,"devRequestTimingInternalsEnd",process.hrtime.bigint());let t="/api/chat/route";t=t.replace(/\/index$/,"")||"/";let{instrumentation:s}=await S.ensureInstrumentation(a,{deferSpans:!0});return S.traceRequest(a,{tracer:(0,r.v)(),spanName:`${a.method||"GET"} ${t}`,httpTarget:a.url,instrumentation:s},(i,r)=>y(a,e,n,t,!1,i,r))}async function y(a,e,t,f,A,P,R){let y=await S.prepare(a,e,{srcPage:f,multiZoneDraftMode:A});if(!y)return e.statusCode=400,e.end("Bad Request"),null==t.waitUntil||t.waitUntil.call(t,Promise.resolve()),null;let{buildId:I,deploymentId:T,params:K,nextConfig:v,parsedUrl:H,isDraftMode:D,prerenderManifest:L,routerServerContext:E,isOnDemandRevalidate:x,revalidateOnlyGenerated:C,resolvedPathname:M,clientReferenceManifest:U,serverActionsManifest:G,previewProps:B}=y,j=(0,l.f)(f),O=!!L.routes[M]&&(S.isDev||(0,b.f)(M,S.cacheOwner,L.routes[M])),N=!!(L.dynamicRoutes[j]||O),$=async()=>((null==E?void 0:E.render404)?await E.render404(a,e,H,!1):e.end("This page could not be found"),null);if(N&&!D){let a=L.dynamicRoutes[j];if(a&&!1===a.fallback&&!O){if(v.adapterPath)return await $();throw new c.NoFallbackError}}let J=null;!N||S.isDev||D||(J="/index"===(J=M)?"/":J),G&&U&&(0,s.f)({page:f,clientReferenceManifest:U,serverActionsManifest:G});let _=a.method||"GET",q=(0,r.v)(),W=!!(null==E?void 0:E.isWrappedByNextServer),F=!!(0,i.w)(a,"minimalMode"),V=(0,i.w)(a,"incrementalCache")||await S.getIncrementalCache(a,v,B,L,F);null==V||V.resetRequestCache(),globalThis.__incrementalCache=V;let Y={params:K,previewProps:B,renderOpts:{experimental:{authInterrupts:!!v.experimental.authInterrupts,useCacheTimeout:v.experimental.useCacheTimeout,durableUseCacheEntries:!!v.experimental.durableUseCacheEntries},cacheComponents:!!v.cacheComponents,validationLevel:v.experimental.instantInsights.validationLevel,isDraftMode:D,incrementalCache:V,hmrRefreshHash:(0,i.w)(a,"hmrRefreshHash"),cacheLifeProfiles:v.cacheLife,staticPageGenerationTimeout:v.staticPageGenerationTimeout,waitUntil:t.waitUntil,onClose:a=>{e.on("close",a)},onAfterTaskError:void 0},sharedContext:{buildId:I,deploymentId:T}},z=new u.x(a),Q=new u.e(e),X=o.k.fromNodeNextRequest(z,(0,o.t)(e)),Z=async({previousCacheEntry:n})=>{try{if(!F&&x&&C&&!n)return e.statusCode=404,e.setHeader("x-nextjs-cache","REVALIDATED"),e.end("This page could not be found"),null;let i=null===J?await S.handle(X,Y):await S.prerender(X,Y);a.fetchMetrics=Y.renderOpts.fetchMetrics;let r=Y.renderOpts.pendingWaitUntil;r&&t.waitUntil&&(t.waitUntil(r),r=void 0);let s=Y.renderOpts.collectedTags;if(!N)return await (0,k.f)(z,Q,i,r),null;{let a=await i.blob(),e=(0,m.S)(i.headers);s&&(e[h.M]=s),!e["content-type"]&&a.type&&(e["content-type"]=a.type);let n=void 0!==Y.renderOpts.collectedRevalidate&&!(Y.renderOpts.collectedRevalidate>=h.Q)&&Y.renderOpts.collectedRevalidate,t=void 0===Y.renderOpts.collectedExpire||Y.renderOpts.collectedExpire>=h.Q?!1!==n&&n>0?v.expireTime:void 0:Y.renderOpts.collectedExpire;return{value:{kind:w.x.APP_ROUTE,status:i.status,body:Buffer.from(await a.arrayBuffer()),headers:e},cacheControl:{revalidate:n,expire:t}}}}catch(e){throw(null==n?void 0:n.isStale)&&await S.onRequestError(a,e,{routerKind:"App Router",routePath:f,routeType:"route",revalidateReason:(0,p.f)({isStaticGeneration:null!==J,isOnDemandRevalidate:x})},!1,E),e}},aa=async i=>{try{var s,l;let i=await S.handleResponse({req:a,nextConfig:v,cacheKey:J,routeKind:n.f.APP_ROUTE,isFallback:!1,previewProps:B,prerenderManifest:L,isRoutePPREnabled:!1,isOnDemandRevalidate:x,revalidateOnlyGenerated:C,responseGenerator:Z,waitUntil:t.waitUntil,isMinimalMode:F});if(null!==i&&"error"in i)throw i.error;if(!N)return;if((null==i||null==(s=i.value)?void 0:s.kind)!==w.x.APP_ROUTE)throw Error(`Invariant: app-route received invalid cache entry ${null==i||null==(l=i.value)?void 0:l.kind}`);F||e.setHeader("x-nextjs-cache",x?"REVALIDATED":i.isMiss?"MISS":i.isStale?"STALE":"HIT"),D&&e.setHeader("Cache-Control","private, no-cache, no-store, max-age=0, must-revalidate");let r=(0,m.G)(i.value.headers);F&&N||r.delete(h.M),!i.cacheControl||e.getHeader("Cache-Control")||r.get("Cache-Control")||r.set("Cache-Control",(0,g.f)(i.cacheControl)),await (0,k.f)(z,Q,new Response(i.value.body,{headers:r,status:i.value.status||200}));return}catch(n){if(n instanceof c.NoFallbackError||await S.onRequestError(a,n,{routerKind:"App Router",routePath:j,routeType:"route",revalidateReason:(0,p.f)({isStaticGeneration:null!==J,isOnDemandRevalidate:x})},!1,E),N)throw n;if(e.headersSent){if(i){let a=n instanceof Error?n:Error("Unknown app route error");i.recordException(a),i.setStatus({code:r.J.ERROR,message:a.message}),i.setAttribute("error.type",a.name)}e.writableEnded||e.destroyed||e.end()}else await (0,k.f)(z,Q,new Response(null,{status:500}));return}finally{(()=>{if(!i)return;let a=e.statusCode;i.setAttributes({"http.status_code":a,"next.rsc":!1}),a&&a>=500&&(i.setStatus({code:r.J.ERROR}),i.setAttribute("error.type",a.toString()));let n=q.getRootSpanAttributes();if(!n)return;if(n.get("next.span_type")!==d.q.handleRequest)return console.warn(`Unexpected root span type '${n.get("next.span_type")}'. Please report this Next.js issue https://github.com/vercel/next.js`);let t=n.get("next.route")||j,s=`${_} ${t}`;i.setAttributes({"next.route":t,"http.route":t,"next.span_name":s}),i.updateName(s),R&&R!==i&&(R.setAttribute("http.route",t),R.updateName(s))})()}};W||void 0===a.url||null==P||P.setAttribute("http.target",a.url),await aa(P)}a.s(["handler",0,R,"patchFetch",0,function(){return(0,t.f)({workAsyncStorage:f,workUnitAsyncStorage:A})},"routeModule",0,S,"serverHooks",0,P,"workAsyncStorage",0,f,"workUnitAsyncStorage",0,A])},6193,a=>{"use strict";var e=a.i(89171);let n="69.4% target pemulihan 2026";async function t(t){try{let i,{messages:r=[],customApiKey:s}=await t.json(),l=r.filter(a=>"user"===a.role).pop(),u=l?.content||"",o=s||process.env.GEMINI_API_KEY||process.env.GOOGLE_GENERATIVE_AI_API_KEY;if(o)try{let{createGoogleGenerativeAI:t}=await a.A(66490),{generateText:i}=await a.A(94087),s=t({apiKey:o}),l=`Anda adalah "GardaBot AI" (Asisten Cerdas Garda Hutan Indonesia).
Tugas Anda adalah memantau dan memberikan update terkini mengenai:
1. Kasus kebakaran hutan (Karhutla) dan sebaran titik api di Indonesia (Kalimantan, Sumatera, Papua, Sulawesi, dll).
2. Laju deforestasi / penggundulan hutan dan faktor penyebabnya (pembukaan lahan sawit, tambang liar, pembalakan).
3. JUMLAH HUTAN YANG SUDAH DIPERBAIKI / DIREBOISASI: Total lahan terehabilitasi (86.320 Ha), jumlah pohon yang sudah ditanam (2.450.800+ pohon), serta target pemulihan.
4. Program relawan / volunteer reboisasi dan aksi tanam pohon nusantara.
5. Rekomendasi bibit pohon lokal (Ulin, Meranti, Jelutung Rawa, Gaharu, Mangrove) untuk restorasi gambut & tanah mineral.

Data Referensi Terkini Sistem Garda Hutan:
- Total Titik Panas Aktif Nasional: 148 titik
- Luas Karhutla Terbakar Tahun Ini: ${38450..toLocaleString("id-ID")} Ha
- Luas Deforestasi Terpantau: ${122900..toLocaleString("id-ID")} Ha
- LUAS HUTAN DIPERBAIKI / DIREHABILITASI: ${86320..toLocaleString("id-ID")} Ha (${n})
- Total Pohon Tertanam: ${2450800..toLocaleString("id-ID")} bibit
- Relawan Terdaftar: ${14820..toLocaleString("id-ID")} relawan
- Sekat Kanal Gambut Dibangun: 428 unit
- Provinsi Terkritis: Kalimantan Tengah (42 hotspots, ISPU 280), Riau (31 hotspots, ISPU 260), Sumsel (24 hotspots), Kalbar (22 hotspots), Papua Selatan (18 hotspots).
- Lokasi Aksi Relawan Aktif: Sebangau Kalteng, Bukit Tigapuluh Jambi, Sungai Wain Kaltim, Pesisir Merauke Papua, Riau Hijau.

Format respon dengan Markdown yang rapi, ramah, profesional, menggunakan emotikon yang relevan, dan berikan data angka yang presisi.`,u=await i({model:s("gemini-1.5-flash"),system:l,messages:r.map(a=>({role:"assistant"===a.role?"assistant":"user",content:a.content}))});if(u&&u.text)return e.NextResponse.json({role:"assistant",content:u.text,isAiGenerated:!0})}catch(a){console.warn("Gemini AI API call failed, using intelligent rule-based engine:",a?.message)}let d=(i=u.toLowerCase().trim()).includes("update")||i.includes("kebakaran")||i.includes("karhutla")||i.includes("titik api")||i.includes("hotspot")?i.includes("perbaiki")||i.includes("rehabilitasi")||i.includes("reboisasi")||i.includes("pulih")?`### 📊 Update Karhutla & Progres Pemulihan Hutan Nasional
*(Pembaruan: 20 November 2026, 14:00 WIB)*

Berikut adalah komparasi kondisi kebakaran dan area yang telah berhasil diperbaiki:

🔥 **Kondisi Kebakaran Hutan (Terdampak):**
* **Titik Api Aktif (Hotspot):** **148 titik** tersebar di 6 provinsi utama.
* **Total Luas Karhutla Terbakar:** **${38450..toLocaleString("id-ID")} Hektar** tercatat sepanjang tahun berjalan.
* **Provinsi Paling Rawan Saat Ini:** Kalimantan Tengah (42 titik api), Riau (31 titik api), Sumatera Selatan (24 titik api).

🌱 **Kondisi Hutan yang Telah Diperbaiki / Direhabilitasi:**
* **Luas Hutan yang Berhasil Dipulihkan:** **${86320..toLocaleString("id-ID")} Hektar** (Mencapai **${n}**).
* **Total Bibit Pohon Tertanam:** **${2450800..toLocaleString("id-ID")} pohon** dari berbagai spesies lokal (Ulin, Meranti, Jelutung).
* **Sekat Kanal Gambut Dibangun:** **428 unit** untuk membasahi kembali gambut kering.
* **Relawan Terlibat:** **${14820..toLocaleString("id-ID")} relawan** di seluruh Indonesia!

🌿 *Anda dapat bergabung langsung dalam aksi penanaman berikutnya di menu **Aksi Reboisasi** atau mendaftarkan diri sebagai relawan!*`:`### 🔥 Laporan Situasi Kebakaran Hutan (Karhutla) Indonesia
*(Data Deteksi Satelit VIIRS NOAA-20 & MODIS Terra/Aqua)*

Saat ini terpantau **148 titik api aktif** di wilayah Indonesia dengan rincian provinsi tertinggi:

1. **Kalimantan Tengah:** 42 titik api *(Konsentrasi di Pulang Pisau, Palangka Raya, Kotim - Status Gambut Kritis, ISPU 280)*
2. **Riau:** 31 titik api *(Dumai, Bengkalis, Siak - Asap tebal mengarah ke barat laut, ISPU 260)*
3. **Sumatera Selatan:** 24 titik api *(Ogan Komering Ilir & Banyuasin - Lahan gambut KHG)*
4. **Kalimantan Barat:** 22 titik api *(Ketapang & Kubu Raya)*
5. **Papua Selatan:** 18 titik api *(Merauke & Mappi - Sabana dan rawa)*
6. **Jambi:** 11 titik api *(Tanjung Jabung Timur & Muaro Jambi)*

⚠️ **Catatan Petugas Lapangan:**
Sebagian besar kebakaran terkonsentrasi pada kawasan **lahan gambut dalam** yang telah mengalami pengeringan kanal. Tim Manggala Agni dan Relawan Garda Hutan saat ini sedang melakukan operasi pemadaman darat dan water bombing di 14 sektor prioritas.`:i.includes("perbaiki")||i.includes("pulih")||i.includes("rehabilitasi")||i.includes("reboisasi")||i.includes("tanam pohon")||i.includes("pohon tertanam")?`### 🌱 Update Restorasi & Hutan yang Berhasil Diperbaiki
*(Upaya Kolaborasi Aliansi Relawan Garda Hutan, Komunitas Adat & KLHK)*

Sampai dengan pekan ini, kabar baik dari upaya pemulihan ekosistem hutan nusantara:

* 🌳 **Total Area Berhasil Diperbaiki:** **${86320..toLocaleString("id-ID")} Hektar** lahan bekas terbakar dan terdegradasi telah ditanami kembali.
* 🌲 **Jumlah Pohon Tertanam:** **${2450800..toLocaleString("id-ID")} bibit pohon endemik**.
* 💧 **Pemulihan Hidrologi Gambut:** **428 sekat kanal** aktif mempertahankan kelembapan kubah gambut agar tidak terbakar lagi.
* 👥 **Kekuatan Relawan:** **${14820..toLocaleString("id-ID")} pemuda dan relawan konservasi**.

**📍 Progres per Wilayah Restorasi Utama:**
* **Sebangau (Kalteng):** 1.420 Ha pulih, 48.350 pohon ditanam (Progres 64%).
* **Bukit Tigapuluh (Jambi/Riau):** 980 Ha pulih, 36.200 pohon ditanam (Progres 72%).
* **Sungai Wain (Kaltim):** 650 Ha pulih, 24.800 pohon ditanam (Progres 70%).
* **Pesisir Merauke (Papua):** 1.850 Ha mangrove & sempadan sungai pulih (Progres 70%).

💡 *Ingin ikut menanam? Anda bisa memilih proyek di menu **Aksi Reboisasi** dan mendapatkan E-Sertifikat Relawan!*`:i.includes("gundul")||i.includes("deforestasi")||i.includes("penebangan")||i.includes("illegal logging")||i.includes("sawit")||i.includes("tambang")?`### 🚨 Status Deforestasi & Penggundulan Hutan Indonesia
*(Analisis Citra Satelit Sentinel-2, Landsat-8 & GLAD Alerts)*

Tahun ini terdeteksi akumulasi kehilangan tutupan hutan primer sebesar **${122900..toLocaleString("id-ID")} Hektar**. 

**4 Wilayah Deforestasi Paling Kritis:**
1. **Boven Digoel (Papua Selatan):** 8.500 Ha — Pembukaan hutan perawan skala besar untuk konsesi perkebunan. Kehilangan kanopi mencapai 52%.
2. **Taman Nasional Tesso Nilo (Riau):** 4.250 Ha — Perambahan liar dan alih fungsi menjadi perkebunan sawit ilegal di habitat gajah.
3. **Morowali (Sulawesi Tengah):** 3.400 Ha — Pembukaan koridor lereng bukit untuk ekspansi penambangan nikel terbuka.
4. **Kawasan Gambut Sebangau (Kalteng):** 3.120 Ha — Penebangan liar dan pembuatan kanal ilegal yang mengeringkan gambut.

🛡️ **Tindakan Pencegahan:**
Garda Hutan secara aktif meneruskan koordinat spasial deforestasi ke satgas penegakan hukum kehutanan serta mengorganisir tim relawan untuk aksi patroli drone dan restorasi batas hutan.`:i.includes("volunteer")||i.includes("relawan")||i.includes("daftar")||i.includes("gabung")||i.includes("cara ikut")||i.includes("adopsi")?`### 🤝 Cara Bergabung Sebagai Relawan Reboisasi Garda Hutan

Menjadi bagian dari garda penyelamat hutan Indonesia sangat mudah! Berikut langkahnya:

1. **Pilih Lokasi Aksi:** Buka tab **"Aksi Reboisasi"** pada website ini dan pilih lokasi terdekat (Sebangau Kalteng, Bukit Tigapuluh Jambi, Sungai Wain Kaltim, Riau, atau Merauke Papua).
2. **Isi Formulir Relawan:** Klik tombol **"Daftar Jadi Relawan"**, masukkan nama, nomor WhatsApp, domisili, dan peran yang diinginkan:
   * 🌱 *Relawan Lapangan (Aksi Tanam & Pembibitan)*
   * 🚚 *Tim Logistik & Medis Lapangan*
   * 🚁 *Tim Monitoring Satelit & Drone*
   * 📢 *Edukator & Dokumentasi Lingkungan*
3. **Dapatkan E-Tiket Relawan:** Sistem akan langsung menerbitkan ID Relawan resmi dan tiket aksi digital.
4. **Adopsi Pohon:** Jika Anda berhalangan hadir ke lapangan, Anda juga dapat **mengadopsi bibit pohon** (Ulin, Meranti, Jelutung) mulai dari Rp 15.000/pohon dan tim relawan kami yang akan menanam serta merawatnya!

Yuk daftar sekarang, alam membutuhkan aksi nyata kita! 🌲`:i.includes("pohon")||i.includes("bibit")||i.includes("spesies")||i.includes("ulin")||i.includes("meranti")||i.includes("jelutung")||i.includes("gambut")?`### 🌳 Rekomendasi Pohon Terbaik untuk Restorasi Hutan Indonesia

Penanaman tidak boleh asal sembarang pohon. Kami menggunakan pohon lokal berdaya adaptasi tinggi:

1. **Jelutung Rawa (*Dyera costulata*):**
   * *Cocok untuk:* Lahan gambut basah dan pasca karhutla.
   * *Keunggulan:* Akarnya mengunci air gambut dan getahnya bernilai ekonomi bagi masyarakat tanpa harus menebang pohon.
2. **Ulin / Kayu Besi (*Eusideroxylon zwageri*):**
   * *Cocok untuk:* Hutan hujan dataran rendah Kalimantan & Sumatera.
   * *Keunggulan:* Serapan karbon 120 kg CO₂/thn dan usia hidup hingga ratusan tahun.
3. **Meranti Merah (*Shorea leprosula*):**
   * *Cocok untuk:* Mengembalikan kanopi hutan primer yang rusak akibat deforestasi.
4. **Bakau Kurap (*Rhizophora mucronata*):**
   * *Cocok untuk:* Pesisir dan muara sungai, penyerap karbon biru (3x lipat hutan darat).

Semua bibit ini tersedia untuk program adopsi di platform Garda Hutan!`:i.includes("lapor")||i.includes("darurat")||i.includes("bantuan")||i.includes("nomor")||i.includes("pemadam")?`### 🚨 Kontak Darurat Penanganan Karhutla
Jika Anda melihat titik api atau kebakaran hutan di sekitar Anda:

* 📞 **Manggala Agni KLHK (Pusat):** (021) 573-0144 / Hotline: 0811-9659-111
* 🚒 **Posko Damkar & Penyelamatan:** 113
* 🛡️ **Pusdalops BNPB:** 117
* 📱 **Formulir Lapor Mandiri:** Klik tombol **"Lapor Karhutla"** di bagian atas website ini untuk mengirim koordinat GPS dan foto langsung ke sistem kami.`:`### 🌲 Halo! Saya GardaBot AI, Asisten Garda Hutan Indonesia.

Saya dapat membantu Anda dengan informasi real-time mengenai:
* 🔥 **Update Karhutla:** Sebaran 148 titik api aktif hari ini di Kalimantan, Sumatera, Papua.
* 🌱 **Progres Pemulihan:** ${86320..toLocaleString("id-ID")} Ha hutan yang sudah diperbaiki & ${2450800..toLocaleString("id-ID")} pohon tertanam.
* 🚨 **Pantauan Deforestasi:** Analisis perambahan liar dan kehilangan tutupan hutan.
* 🤝 **Aksi Relawan:** Cara mendaftar menjadi relawan penanaman pohon di daerah Anda.

*Silakan ketik pertanyaan Anda, misalnya: "Bagaimana kondisi kebakaran di Kalimantan Tengah?" atau "Berapa hektar hutan yang sudah diperbaiki tahun ini?"*`;return e.NextResponse.json({role:"assistant",content:d,isAiGenerated:!1})}catch(a){return console.error("Chat API error:",a),e.NextResponse.json({role:"assistant",content:"Halo! Saya GardaBot AI. Terjadi sedikit kendala koneksi, namun data monitoring kami menunjukkan ada 148 titik api aktif hari ini dan 86.320 Ha hutan telah berhasil direhabilitasi oleh tim relawan & KLHK. Ada yang ingin Anda tanyakan seputar wilayah tertentu?"},{status:200})}}a.s(["POST",0,t,"dynamic",0,"force-dynamic"],6193)}];

//# sourceMappingURL=_19r2sgoozfgx7._.js.map