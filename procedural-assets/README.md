# Aset Nusantara 0.30.0 Lite

Untuk proyek baru, pilih satu prompt TXT atau PDF di `../prompts/`.
`TAHAP-1` hanya menulis proyek; `DENGAN-PENGUJIAN` juga menjalankan QA.
Keduanya menggunakan `storySeed`, `createVariant` dan `resolveVariant`
dari `index.js`. Petunjuk lengkap di CATALOG.md. Jalankan server lokal
dan buka `preset.html`, pilih variasi Tinggi, ketik judul cerita lalu
tekan Enter untuk membandingkan tampilan.

Revisi keempat: enam pilihan `bodyType` di `createAvatar`, `createPreset`
dan galeri `preset.html`. Perbandingan: `perbandingan-tubuh.png`.

Revisi ketiga: `sulePrikitiw` memakai headphone hitam dan perona pipi
merah muda bulat (`blushBulat`). Pratinjau dekat: `sule.png`.

Revisi lokal: skala karakter saat pose, posisi dan ukuran aksesori,
warna topi SD dan satpam, setangan leher Pramuka, serta galeri 21 preset.
Revisi kedua: `siswiSmaHijab`, seragam satpam krem dan cokelat, `sulePrikitiw`
dengan penutup kepala halus dan pita fuchsia, batik guru, jas kepala sekolah
dan variasi warna serta motif daster.
Buka `preset.jpg` langsung atau `preset.html` melalui server lokal.

Versi ringan tanpa paket tekstur PBR, alat Python, dan gambar demo PBR.

Daftar lengkap isi paket, API, opsi, dan aturan pakai untuk AI agent
dan pengguna ada di CATALOG.md. README ini riwayat versi.

0.29.3: preset ketuaRt memakai batik.
0.29.2: aksesori kepala menempel ke pivot leher (mengikuti pose
menunduk/menoleh, peci tidak melayang); preset kakek (rambut putih
curtains, koko, tanpa peci/kacamata) dan ketuaRt (koko, peci, kacamata,
alis tebal, determined) disesuaikan acuan.
0.29.1: preset sulePrikitiw disesuaikan acuan Roblox: wajah pucat,
rambut pirang licin, kacamata hitam, pita leher pink besar, jas marun.
0.29.0: preset sulePrikitiw (meme Freekitiw): botak, riasan mata
gelap, lipstik ungu, syal pink, headphone hitam, ekspresi deadpan.
0.28.1: tepi peras rambut dinaikkan + transisi bertahap, pita botak
di sisi kepala hilang.
0.28.0: rambut tidak lagi menembus aksesori kepala (saran Arena):
vertex rambut di atas tepi topi diperas masuk rongga aksesori
(peci/blangkon/cap/topi sekolah/bucket/cowboy/helm/caping kerucut),
bandana/ikat kepala hanya memeras pitanya, headphone/mahkota naik ke
atas rambut, hijab menyembunyikan rambut. Kaca helm dinaikkan dan
dibuat transparan agar tidak menutupi wajah.
0.27.1: lembar wajah dikecilkan cell 512 -> 192 (3072x2316 ->
1152x868, ~7x lebih ringan) dan kanvas wajah/outfit + teksturnya
di-cache global: crowd berbagi satu tekstur per varian, bukan satu
lembar per orang (sebelumnya crowd 40 bisa lewat 1 GB memori wajah).
0.27.0: 50 material PBR asli CGBookcase CC0 (base+normal+ORM 512px
webp, 6,6 MB) di materials/ lewat createPBRMaterial(id,{repeat});
opsional untuk permukaan proyek ber-UV, bawaan tetap warna rata.
0.26.0: tekstur PBR asli CGBookcase (CC0) hanya untuk permukaan besar
tanah/jalan/atap: rumput, tanah, jalan, jalan-tanah, atap-seng di
textures/ (512px JPG, basecolor+normal+roughness) lewat
createSurfaceMaterial(id,{repeat}). Palet warna diperluas 14 kategori:
genteng, jerami, pasir, lumut, daun kering, air kolam, karpet,
terakota, marka jalan, bambu, dinding tanah, arang.
0.25.1: label tulisan profesi di baju dihapus (DOKTER/POLISI/TNI/
KOKI/DAMKAR/NELAYAN/SPORT/TUKANG/KEDAI) — profesi dibaca dari warna
dan aksen: salib merah dokter, lencana polisi, loreng tentara, syal
koki, strip reflektif pemadam/tukang, garis nelayan/olahraga. Tulisan
OJEK dan SATPAM dipertahankan karena memang ada di seragam aslinya.
0.25.0: katalog rambut disusun ulang bernuansa Indonesia (hasil
konsultasi Arena): tambah botakSamping, sisirBelakang, mangkok,
kepangDua, sebahu, konde, ikalIbu; afro menjadi keritingBulat;
quiff/mohawk/crew/undercut/messyLong/hime/dread pindah ke
hairStylesExtra (tetap bisa dipakai). Warna rambut bawaan hitam
alami #1c1513.
0.24.1: nama rambut di CATALOG.md dibetulkan, katalog rambut.jpg.
0.24.0: CATALOG.md ditambahkan.
0.23.1: outfit dasterHijab (motif flora daster, panjang sampai mata
kaki, longgar, lengan panjang) dan preset ibuHijab. Daster biasa
tetap ada untuk tokoh tidak berhijab.
0.23.0 sebelumnya:: aturan khusus berhijab — pakaian panjang, longgar,
lengan panjang. Outfit baru smpHijab dan smaHijab (rok panjang
sampai mata kaki, flare longgar, lengan panjang sampai pergelangan,
hanya telapak tangan yang terlihat); gamis diperpanjang dan
dilonggarkan dengan lengan panjang. Preset siswiSmpHijab memakai
smpHijab, guruHijab memakai gamis.
0.22.0 sebelumnya:: hijab ditulis ulang sebagai satu cangkang kain
loft cincin superellipse (hasil konsultasi Arena) — menyambung
ubun-ubun, bawah dagu, bahu, sampai dada dengan jatuhan membulat V,
bukaan wajah oval berbibir lipatan dan ciput gelap, lipatan halus di
jatuhan. Warna preset: siswi biru #34558b, guru marun #8a3b55.
0.21.1 sebelumnya: perbaikan hijab — bola hijab digeser ke belakang agar
bidang wajah bersih (sebelumnya bercak putih menutupi wajah bawah),
panel dada diturunkan agar tidak menutup mulut, preset berhijab
memakai rambut bald, dan skala aksesori preset tidak lagi dobel.
0.21.0 sebelumnya: (tahap 3, terakhir sisa katalog generator): detail
wajah setFaceDetail(avatar,['blush'|'sweat'|'freckles'|'eyelid'|
'tear'|'bandage']) digambar di salinan sel ekspresi aktif, [] untuk
mengembalikan wajah asli; poros pergelangan kaki ankle_L/ankle_R di
avatar.parts, pose walk/run kini toe-off, jinjit tinggal memutar
ankle. Dengan ini seluruh bagian generator yang relevan sudah
diambil: pose, ekspresi, siku/lutut/pergelangan kaki, aksesori,
rambut, outfit, preset, crowd, prop tangan, karakter acak, detail
wajah.
0.20.0 sebelumnya: (tahap 2): aksesori 12 -> 26 (kumis, jenggot, anting,
kalung, jam_tangan, gelang, topi_cowboy, topi_bucket, bandana,
ikat_kepala, mahkota, headphone, pita, dasi_kupu); rambut 12 -> 24
(buzz, crew, pompadour, undercut, messyLong, straightLong, hime,
ponyLow, bunLow, afro, dread, bald); outfit +10 (dokter, polisi,
tentara, koki, pemadam, nelayan, olahraga, jasHujan, tukang, kasual).
0.19.0 sebelumnya: (tahap 1 sisa katalog generator): crowd generator
createCrowd(tema,{count 1..64,seed,width,depth}) tema warga/pasar/
sekolah_sd/sekolah_smp/sekolah_sma/pramuka/guru/jalanan/campuran,
deterministik dari seed, userData.members berisi avatar+pose+phase;
createRandomCharacter(seed,tema); prop di tangan attachProp(avatar,
'phone'|'buku'|'nampan'|'palu'|'payung'|'tas'|'bola'|'botol'|'sapu'|
'koper') menempel di poros siku mengikuti pose.
0.18.0 sebelumnya:: 18 preset karakter createPreset(nama) — anakSd,
siswiSd, anakSmp, siswiSmpHijab, anakSma, siswiSma, pramuka, guru,
guruHijab, kepalaSekolah, ojol, satpam, pedagangBakso, ibuWarung,
petani, ketuaRt, kakek, nenek — outfit/rambut/aksesori/kulit/skala/
ekspresi bawaan lengkap, plus outfit baru ojol (jaket hijau OJEK)
dan satpam. PRESET_NAMES dan CHARACTER_PRESETS diekspor.
0.17.1 sebelumnya:: lip-sync diganti cara salin-sel — tekstur bicara
menyalin sel ekspresi aktif dari faceSheet asli (mata, alis, kacamata,
detail wajah identik), lalu mulut digambar ulang 3 level mengikuti
ritme kata/amplitudo dengan gaya garis dan warna yang sama (#4A1020,
lidah #FF6F86, outline #141414). Level 0 kembali ke tekstur asli.
0.17.0 sebelumnya:: lip-sync dialog setTalking(avatar,t,{words}) atau
{amplitude} — lapisan mulut closed/small/wide/round di atas ekspresi,
membuka per suku kata, vokal o/u bulat, menutup di luar kata/suara,
deterministik dari waktu absolut. Hanya untuk tokoh yang berbicara;
narasi voice-over tidak memakai lip-sync.
0.16.1 sebelumnya:: 6 pose adopsi Roblox-short-skill (total 40 pose):
kneel, lie (berbaring, rootPitch; taruh avatar di tengah kasur
menghadap berlawanan arah tempat tidur), throw (siklus ancang-lempar
1,2 dtk), drive (tangan di setir; options.vehicle/steer memutar
parts.steer), enter_vehicle/exit_vehicle (t 0..1,2 dtk: melangkah,
menunduk di pintu, duduk). driverPose angkot/mobil kini 'drive'.
0.16.0 sebelumnya: (adopsi ide Roblox-short-skill, tanpa GLB): lembar wajah
6x4 = 24 ekspresi sungguhan (neutral, happy, angry, cry, worried, love,
determined, scream, blushing, deadpan, wink, menguap, meringis, lelah,
side_eye, panicked + 8 lama), hewan kampung blocky (kucing, anjing,
kambing, sapi, ayam, bebek, katak; pose stand/walk/sit/sleep/eat/hop
dari waktu absolut), dan kendaraan prosedural (motor, sepeda, becak,
angkot, mobil; roda berputar lewat updateMoving + speed, parts.steer,
userData.seatHeight/driverPose untuk pengemudi). Katalog 92 aset.
0.15.2 sebelumnya: tanda rotasi kaki/lutut diperbaiki (paha pose duduk
sebelumnya menjulur ke belakang); tangan pose sit di pangkuan.
0.15.1 sebelumnya: pose duduk menempel di dudukan interior kita —
`poseAvatar(a,t,'sit',{seatHeight:SEAT_HEIGHTS.kursiSekolah})`
(kursiSekolah 0,47 m, bangku 0,44 m, sofa 0,64 m).
0.15.0 sebelumnya: rig avatar mengadopsi siku dan lutut generator
roblox-character — poros `elbow_L/elbow_R/knee_L/knee_R` di
`avatar.parts`, lengan/kaki terpecah dua segmen dengan UV tekstur
terbagi, dan 34 pose kini memakai tekukan siku/lutut sungguhan
(duduk, bersila, naik motor, hormat, tangan di kepala, makan, HP).
0.14.0 sebelumnya: modul animasi (`src/animasi.js`) meniru katalog
roblox-character v1.2.2 — 34 pose avatar (`poseAvatar(avatar,t,nama)`,
termasuk `ride_motor`, `memalu`, `bawa_tumpukan`, `duduk_bersila`),
blend antar-pose, alias 24 ekspresi, 12 aksesori kampung
(`attachAccessory`), angin shader vegetasi/bendera (`applyWind`), dan
bagian bergerak kipas/jam/lampu/bendera (`updateMoving`). Semua
gerakan dari waktu absolut, seek deterministik. Lihat `animasi.jpg`.
0.13.1 sebelumnya: sama seperti 0.12.0. Generator hewan yang sempat rilis di
0.13.0 dicabut karena gayanya jomplang dengan tokoh dan vegetasi Lite.
Isi terakhir yang dipertahankan adalah interior gelombang 2 — `kompor`, `kulkas`, `rakBuku`,
`karpet`, `gorden` (origin di tengah rel), `jamDinding` (origin di
tengah jam), `radio`, dan `tingkat`. Gelombang 0.11.0 sebelumnya:
set interior Lite acuan PolyInterior — `sofa`,
`mejaMakan`, `lemari`, `tempatTidur`, `mejaSekolah`, `kursiSekolah`,
`papanTulis` (tulisan kapur Indonesia), `televisi`, `kipas`,
`lampuGantung` (origin di plafon), dan `kendi`. Opsi `seed`, `detail`,
`color`, `scale`; lihat `interior.jpg`. Gelombang 0.10.0 sebelumnya:
empat bunga lagi acuan PolyFlora — `anggrek`,
`heliconia`, `lotus`, dan `bungaMatahari`. Gelombang 0.9.0 sebelumnya:
empat generator bunga dengan acuan bentuk PolyFlora
(henry-luo/polyflora, MIT; tanpa kode/tekstur/geometrinya) — `kamboja`,
`bougainvillea`, `melati`, dan `marigold`. Gelombang 0.8.0 sebelumnya:
enam generator lagi — `jati`, `kapok`, `trembesi`, `kopi`,
`kakao`, dan `kembangSepatu` (batang lurus jati, cabang berkarang kapok
berpolong, tajuk payung trembesi, ceri kopi merah, buah kakao di batang,
bunga terompet merah kembang sepatu). Gelombang 0.7.0 sebelumnya:
empat belas generator vegetasi Indonesia — `nangka`,
`rambutan`, `cabai`, `serai`, `pakis`, `rambat`, `durian`, `manggis`,
`belimbing`, `jambu`, `tomat`, `nanas`, `tebu`, dan `bakau` — ditulis
sebagai generator Lite
asli (satu mesh berwarna vertex, opsi `seed`/`detail`/`height`/`fruit`
yang sama) dengan bentuk dan proporsi mengacu katalog PolyPlant
(henry-luo/polyplant, MIT); tidak ada kode, tekstur, atau geometri
PolyPlant yang dipakai. Buah nangka menggantung di batang, buah rambutan
merah di tepi tajuk, dan cabai merah melengkung; `fruit:false`
mematikannya; durian berduri menggantung, manggis ungu, belimbing kuning
berusuk, jambu air merah muda, tomat merah, nanas bermahkota, tebu beruas,
dan bakau berakar tunjang dengan propagul. Total vegetasi sekarang
39 spesies. Lihat `vegetasi-baru.jpg` untuk bunga terbarunya. Three.js offline dan generator prosedural tetap disertakan. `createMaterial` dan `createTexturedAsset` memakai palet warna rata-rata dari CGBookcase (CC0), termasuk jika mode realistic diminta. Demo tampil dengan warna dasar. Tidak perlu mengunduh tekstur.

## Vegetasi Indonesia

Pilih kategori **Vegetasi Indonesia** di katalog dan bandingkan **Jarak dekat** dengan **Latar**. Contoh di `kebun.html` menggunakan `THREE.InstancedMesh` untuk menanam 308 rumpun padi. Lihat `vegetasi-high.jpg`, `vegetasi-low.jpg` dan `kebun.jpg`.

```js
import { createAsset, vegetation } from './procedural-assets/index.js';
const kelapa = createAsset('kelapa', { height: 6, detail: 'high' });
const nangka = vegetation.nangka({ height: 5.4, detail: 'high', seed: 7 });
const cabai = vegetation.cabai({ height: 1.2, fruit: true });
const pisang = vegetation.pisang({ height: 3, fruit: false, detail: 'low' });
pisang.position.set(4,0,1);
nangka.position.set(-5,0,-2);
cabai.position.set(1.5,0,3);
scene.add(kelapa,pisang,nangka,cabai);
```

- ID: `kelapa`, `pisang`, `mangga`, `pepaya`, `beringin`, `bambu`, `padi`, `singkong`, `jagung`, `keladi`, `soka`, `nangka`, `rambutan`, `cabai`, `serai`, `pakis`, `rambat`, `durian`, `manggis`, `belimbing`, `jambu`, `tomat`, `nanas`, `tebu`, `bakau`, `jati`, `kapok`, `trembesi`, `kopi`, `kakao`, `kembangSepatu`, `kamboja`, `bougainvillea`, `melati`, `marigold`, `anggrek`, `heliconia`, `lotus`, `bungaMatahari`.
- `height` menetapkan tinggi total termasuk daun dalam meter. `detail` dipilih manual: `high` (default) atau `low`. `fruit:false` meniadakan buah kelapa, pisang, mangga, pepaya, bulir padi, tongkol jagung, buah nangka/durian di batang, buah rambutan/manggis/belimbing/jambu, cabai/tomat merah, buah nanas, propagul bakau, polong kapok, ceri kopi, buah kakao, bunga kembang sepatu/kamboja/bougainvillea/melati/marigold/anggrek/heliconia/lotus/bunga matahari. `seed` menentukan variasi pada bagian yang memakai angka acak. Bentuk utama beberapa tanaman tetap sama.
- Setiap grup berisi satu mesh statis berwarna lewat vertex, angin opsional lewat `applyWind`. `userData.triangles` mencatat jumlah segitiga. Kedua tingkat detail dibuat secara prosedural; bentuk tajuk dan daun disederhanakan secara artistik.

Klik **Pohon dan lingkungan** untuk melihat `lingkungan.html?trees` dan `lingkungan.html?village`. Tiga bentuk sederhana memakai `createTree({ kind: 'round' })`, `pine` atau `bare`. Posisi cabang `bare` sudah diperbaiki. Tiga bentuk detail dan vegetasi halaman menggunakan modul `nature.js` serta `effects.js` langsung di halaman contoh.

Di `avatar` → `Baju`, pilih `sdRok`, `smpRok`, `smaRok`, `pramukaRok`, `kebaya`, `gamis`, `daster`, `dress`, `cardigan`, `blus`, `blazer`, `overall` atau `sarung`. Geser **Langkah** lalu putar avatar untuk melihat kelim. Contoh: `createAvatar({ outfit:'daster', hairStyle:'doubleBun', clothes:{color:'#315d95'} })`.

Rok, sarung dan bagian bawah gaun memakai mesh pada pinggul. Saat Three.js memperbarui matriks dunia, `src/skirt.js` menyesuaikan kelim dan memendekkan geometri kaki yang tertutup. Panjang `clothes.length` dibatasi 0,23–0,43 dalam satuan lokal. Dirancang untuk ayunan jalan normal ±0,55 radian. Gerakan ekstrem, duduk, berlari dan tendangan perlu diuji tersendiri. Ini deformasi prosedural, tanpa simulasi fisika kain. 

Pilih `avatar` lalu menu **Baju** untuk memadukan pakaian dengan model rambut. `katalog-baju.jpg` menampilkan 12 preset: `sd`, `smp`, `sma`, `pramuka`, `batik`, `koko`, `flanel`, `hoodie`, `varsity`, `jersey`, `montir`, `apron`. Tanpa opsi `outfit`, avatar memakai kaos polos.

```js
const siswa = createAvatar({ hairStyle: 'sidePart', outfit: 'smp' });
const teman = createAvatar({ outfit: 'hoodie', clothes: {
  color: '#8c3257', pants: '#343745', shoe: '#ffffff'
}});
```

Gunakan warna hex enam digit. Pakaian berupa tekstur prosedural pada tubuh blocky. Detail seperti kerah, dasi dan celemek digambar pada tekstur. `vendor/bang/avatar.js` mendukung batas lengan pendek dan panjang. Opsi `outfit` berbentuk objek tekstur tetap didukung. 

Pilih `avatar` di katalog untuk membuka menu **Model rambut**. Lihat `katalog-rambut.jpg` untuk 12 preset tambahan di `src/hair.js`. Pilihan lama `short`, `long`, `messy`, `none` tetap tersedia.

```js
const tokoh = createAvatar({ hairStyle: 'waves', hair: { color: '#281910', length: .9 } });
```

`hair` bisa berupa warna heksadesimal atau objek yang menyesuaikan parameter preset. Preset tambahan menggunakan generator rambut prosedural Bang.

Library ES modules untuk Three.js di browser. Ada 69 generator yang menghasilkan `THREE.Group` Y-up. Library tidak memasang renderer, kamera, lampu, atau loop animasi. Katalog menggunakan Three.js r187 lokal, tanpa CDN.

## Preview

Jalankan dari folder `procedural-assets`:

```powershell
python -m http.server 8800 --bind 127.0.0.1
```

Buka http://127.0.0.1:8800/ untuk memilih, memutar, atau memperbesar objek. `katalog.jpg` berisi ringkasan semua aset. Membuka HTML lewat `file://` bisa diblokir browser.

## Integrasi

Salin `index.js`, `src/` dan `vendor/` sebagai satu folder `procedural-assets` di proyek. Pakai satu instalasi `three` r187 di aplikasi. Untuk HTML tanpa bundler, salin juga `offline-three/` dan sesuaikan import map dari `index.html`. Untuk npm lokal bisa memakai `npm install ./procedural-assets` dengan `three` versi yang cocok, lalu impor dari `nusantara-procedural-assets`.

```js
import { createAsset, createHouse, createTree, createAvatar, disposeAsset }
  from './procedural-assets/index.js';

// scene, lampu, kamera dan renderer disiapkan aplikasi.
const kios = createAsset('warung', { text: 'KOPI PAGI', color: '#286395' });
const rumah = createHouse({ floors: 2, roofLook: 'tiles' });
rumah.position.x = -5;
const pohon = createTree({ height: 4, seed: 12 });
pohon.position.set(4, 0, -1);
const orang = createAvatar({ hairStyle: 'short', color: '#da7351' });
orang.position.z = 3;
orang.setExpression('laugh');
scene.add(kios, rumah, pohon, orang);
// Saat tak lagi digunakan: disposeAsset(kios);
```

Penempatan menggunakan `.position`, `.rotation.y` (radian), `.scale` pada grup terluar. Parameter internal Bang seperti `at`, `from`, `to` tetap memakai sumbu sumber (X, kedalaman, tinggi). Contoh: `at: [2,3,1]` menjadi `(2,1,-3)` di Three.js. Jangan gabungkan penempatan internal dan eksternal tanpa memperhitungkan offset.

## Katalog `createAsset(id, options)`

| ID Nusantara | Opsi utama |
|---|---|
| `warung` | `text`, `color` untuk kanopi, opsi `house` seperti `wall`, `roofColor` |
| `gerobak` | `text`, `color` |
| `posRonda` | `text`, `color` untuk atap |
| `gapura` | `text`, `color` |
| `bendera` | `height` dalam meter, disarankan ≥ 1.2 |
| `pagarBambu` | `count` 2–500, `color` |
| `toren`, `bangku` | `color` |

14 generator Bang: `avatar`, `creature`, `house`, `tree`, `bush`, `fence`, `mailbox`, `lamp`, `bench`, `bin`, `hydrant`, `car`, `snowman`, `pot`. Lihat parameter di `vendor/bang/buildings.js`, `avatar.js`, dan `creature.js`. `avatar` menerima `hairStyle` untuk preset, `hair` untuk warna atau objek rambut. Ekspresi: `smile`, `surprised`, `smirk`, `sad`, `sleep`, `laugh`, `mischief`, `scared`. Rig tersedia di `.parts`. Atap `pantiles` memerlukan opsi `renderer` WebGL; `tiles` lebih sederhana.

## Menambah aset

Di `src/nusantara.js`, buat fungsi lalu masukkan namanya ke objek `nusantara` di akhir file. Katalog interaktif otomatis membaca daftar tersebut. Contoh:

```js
function meja({ color = '#975734' } = {}) {
  const {root, box} = model('meja');
  box(1.2, .08, .7, color, 0, .76, 0);
  for (const x of [-.5,.5]) for (const z of [-.27,.27])
    box(.08,.72,.08,color,x,.36,z);
  return root;
}
// Tambahkan meja ke export const nusantara = { ... }.
```

## Cakupan

- Diuji di Chromium WebGL dengan Three.js r187. Tekstur kanvas membutuhkan DOM. SSR, WebGPU, versi lain dan integrasi langsung ke Sukamaju belum diuji.
- Paket ini menyediakan objek. Simulasi angin rambut, pemutar, postprocessing, hutan, dan timeline dari engine sumber tidak diaktifkan oleh API ini. `vendor/bang/buildings.js` telah disesuaikan untuk menerima slot material. Modul engine lama tidak diperlukan untuk katalog.
- `disposeAsset` untuk objek yang dimiliki sendiri. Jika memakai clone, tekstur PBR bersama atau material milik aplikasi, kelola resource bersama secara terpisah.
- Kode Bang Animation v1.10.0: MIT, © 2026 Bang Tutorial (`vendor/LICENSE`). Three.js: MIT (`offline-three/LICENSE`). Pertahankan pemberitahuan lisensi saat mendistribusikan ulang.
