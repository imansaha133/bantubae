# Katalog Aset Nusantara Lite

Dokumen ini untuk AI agent dan pengguna: daftar lengkap isi paket,
API, opsi, dan aturan pakai. Untuk riwayat versi lihat `README.md`.

## Ringkasan

- Library ES module Three.js r187, gaya blocky bidang warna rata.
- Semua generator menghasilkan `THREE.Group`, satuan meter, Y-up,
  origin umumnya di tanah. Library tidak memasang renderer, kamera,
  lampu, atau loop animasi — itu urusan proyek pemakai.
- Semua gerak dihitung dari waktu absolut `t` (detik) dan seed,
  sehingga seek mundur/maju menghasilkan frame yang sama persis.
- Integrasi: salin `index.js`, `src/`, `vendor/` sebagai satu folder
  `procedural-assets`, pakai satu instalasi `three` r187. Tanpa
  bundler: salin juga `offline-three/` dan sesuaikan import map.
- Katalog visual: buka `index.html` paket ini (92 aset).

## Material permukaan (tekstur PBR)

Tekstur asli CGBookcase CC0 hanya untuk permukaan besar tanah, jalan,
dan atap — benda kecil dan tokoh tetap bidang warna. File di
`textures/` (512px JPG: basecolor, normal, roughness).

```js
const jalan = new THREE.Mesh(geo, await createSurfaceMaterial('jalan', {repeat:16, repeatY:2}));
const rumput = await createSurfaceMaterial('rumput', {repeat:14});
```

ID: `rumput`, `tanah`, `jalan` (aspal), `jalan-tanah`, `atap-seng`.
`createMaterial(id)` tetap warna rata dari palet 64 warna termasuk
genteng, jerami, pasir, lumut, daun kering, air kolam, karpet,
terakota, marka jalan, bambu, dinding tanah, arang.

## Material PBR (50)

`createPBRMaterial(id, {repeat})` memuat tekstur asli CGBookcase CC0
(base, normal, ORM) dari `materials/<kategori>/<id>/` untuk 50 id palet
lama: kayu, dinding bata/beton, lantai, jalan, alam, kain, metal.
Opsional untuk permukaan proyek yang punya UV rapi; aset library tetap
bidang warna. Daftar id: `Object.keys(PBR_MATERIALS)`.

## API utama

```js
import {
  createAsset, createAvatar, createPreset, createCrowd,
  createRandomCharacter, poseAvatar, setTalking, setFaceDetail,
  attachAccessory, attachProp, applyWind, updateMoving,
  catalog, vegetation, interior, hewan, kendaraan,
  POSE_NAMES, EXPRESSIONS, ACCESSORIES, HAND_PROPS,
  PRESET_NAMES, CROWD_THEME_NAMES, SEAT_HEIGHTS,
} from './procedural-assets/index.js';

const pohon = createAsset('kelapa', { seed: 7, detail: 'low' });
const guru  = createPreset('guruHijab');
poseAvatar(guru, t, 'wave', { expression: 'happy' });
```

- `createAsset(id, options)` — buat aset katalog apa pun.
- `createTexturedAsset(id, options)` — varian material palet rata-rata.
- `disposeAsset(root)` — buang geometri/material.
- `createMaterial(name)`, `listMaterials()` — material palet.

## Aset katalog (92)

### Nusantara (8)
`warung`, `gerobak`, `posRonda`, `gapura`, `bendera` (kain berkibar
via `applyWind` mode `flag` / `updateMoving`), `pagarBambu`, `toren`,
`bangku`.

### Vegetasi (39)
Opsi: `{seed, detail:'high'|'low', height, fruit}`. `height` = tinggi
total termasuk daun (meter). `fruit:false` menghilangkan buah/bunga.
Satu mesh vertex-colour statis; angin lewat `applyWind`.

`kelapa`, `pisang`, `mangga`, `pepaya`, `beringin`, `bambu`, `padi`,
`singkong`, `jagung`, `keladi`, `soka`, `nangka`, `rambutan`, `cabai`,
`serai`, `pakis`, `rambat`, `durian`, `manggis`, `belimbing`, `jambu`,
`tomat`, `nanas`, `tebu`, `bakau`, `jati`, `kapok`, `trembesi`, `kopi`,
`kakao`, `kembangSepatu`, `kamboja`, `bougainvillea`, `melati`,
`marigold`, `anggrek`, `heliconia`, `lotus`, `bungaMatahari`.

Untuk penanaman massal (sawah dsb.) pakai `detail:'low'` +
`THREE.InstancedMesh`.

### Interior (19)
Opsi: `{seed, detail, color, scale}`. Origin di lantai, kecuali
`lampuGantung` di plafon, `gorden` di tengah rel, `jamDinding`,
`papanTulis`, `televisi` di tengah panel (untuk dinding).

`sofa`, `mejaMakan`, `lemari`, `tempatTidur`, `mejaSekolah`,
`kursiSekolah`, `papanTulis` (tulisan kapur Indonesia), `televisi`,
`kipas` (rotor berputar via `updateMoving`), `lampuGantung` (bohlam
berkedip halus), `kendi`, `kompor`, `kulkas`, `rakBuku`, `karpet`,
`gorden`, `jamDinding` (jarum berjalan via `updateMoving`), `radio`,
`tingkat`.

### Hewan (7)
Opsi: `{seed, detail, color, scale, pose, time}`. Menghadap +Z.
Pose dari waktu absolut: `hewan.userData.setPose(t, pose)` dengan
pose `stand|walk|sit|sleep|eat|hop`.

`kucing`, `anjing`, `kambing`, `sapi`, `ayam` (jantan/betina per seed),
`bebek`, `katak`.

### Kendaraan (5)
Opsi: `{seed, detail, color, scale, speed}`. Menghadap +Z.
`userData.seatHeight`, `userData.driverPose`, `userData.setSpeed(v)`,
setir di `userData.parts.steer`. Roda/pedal berputar via
`updateMoving(kendaraan, t)`.

`motor` (box ojek, pose `ride_motor`), `sepeda` (`ride_bike`), `becak`
(`ride_bike`), `angkot` (`drive`), `mobil` (`drive`).

### Bangunan & lain (14)
`avatar`, `creature`, `house`, `tree`, `bush`, `fence`, `mailbox`,
`lamp`, `bench`, `bin`, `hydrant`, `car`, `snowman`, `pot`.
Juga `createHouse()`, `createTree()`.

## Karakter

### Avatar
`createAvatar({outfit, hairStyle, hair, skin, scale, seed, expression})`.
Rig `avatar.parts`: `leg_L/R`, `knee_L/R`, `ankle_L/R`, `arm_L/R`,
`elbow_L/R`, `neck`, `hips`, `root`. Ayunan ke depan = rotasi x
negatif. `avatar.setExpression(nama)`.

### Preset karakter (21)
Lihat `preset.jpg` atau buka `preset.html` lewat server lokal untuk empat sudut pandang.
Grup aksesori mengikuti sendi leher atau pinggul. Cari dengan
`avatar.getObjectByName('aksesori-backpack')` (pencarian rekursif).
`createPreset(nama, options)` — tokoh utuh: outfit, rambut, aksesori,
kulit, skala, ekspresi bawaan.

`anakSd`, `siswiSd`, `anakSmp`, `siswiSmpHijab`, `anakSma`, `siswiSma`, `siswiSmaHijab`,
`pramuka`, `guru`, `guruHijab`, `kepalaSekolah`, `ojol`, `satpam`,
`pedagangBakso`, `ibuHijab`, `ibuWarung`, `petani`, `ketuaRt`, `kakek`,
`nenek`, `sulePrikitiw`.

### Variasi per cerita (0.30.0-lite)
```js
import {storySeed, createVariant, resolveVariant, createPreset} from './procedural-assets/index.js';
const seed = storySeed(judul, words.map(w=>w.word).join(' '));
const arka = createVariant('anakSmp', {seed, characterId:'arka'});
const raka = createVariant('anakSmp', {seed, characterId:'raka', variation:'high',
  overrides:{hairStyle:'spikes',bodyType:'chubby'}});
const config = resolveVariant('kakek',{seed,characterId:'kakek-arka'});
const kakek = createPreset('kakek', config);
```

`seed` angka atau teks (bawaan 1), `characterId` ID tetap per tokoh
(bawaan nama preset). `storySeed` menormalkan spasi dan huruf besar.
Gunakan narasi tanpa timestamp. `variation`:
- `none`: preset asli. `sulePrikitiw` selalu memakai tampilan asli
  kecuali ada `overrides` eksplisit.
- `low`: variasi warna, detail wajah, tinggi dan aksesori sesuai peran.
- `high` (bawaan): juga variasi model rambut, pakaian dan tubuh sesuai
  peran. Seragam dan bentuk tubuh khas dipertahankan.

`overrides` menang atas variasi. `face` dan `clothes` digabung satu tingkat;
`accessories` dan `faceDetails` mengganti seluruh daftar. Contoh:
`overrides:{accessories:[['headphone','#101017'],'backpack']}`.
Gunakan data biasa yang dapat disimpan sebagai JSON. `resolveVariant`
menghasilkan konfigurasi tanpa membuat mesh. Hasil yang sama tersedia di
`avatar.userData.variant`. Simpan bersama nama preset dan versi pustaka untuk
serial, lalu muat dengan `createPreset(nama,config)` tanpa mengacak ulang.
Variasi tidak menyimpan riwayat video. Jika dua tampilan mirip, gunakan
override atau ID berbeda, misalnya `raka-2`. `createCrowd('pasar',
{seed,variation:'high'})` menggunakan variasi per warga; tanpa opsi
`variation`, perilaku crowd lama tetap berlaku.

### Bentuk tubuh
`createAvatar` dan `createPreset` menerima `bodyType` secara terpisah dari `scale`.
Pilihan tersedia lewat `Object.keys(BODY_TYPES)` dari `index.js`.
`normal` mempertahankan proporsi awal. Bawaan lainnya: `slim` (anakSma),
`athletic` (satpam), `chubby` (kepalaSekolah), `fat` (ketuaRt), `elderly`
(kakek dan nenek). Pilihan juga berlaku untuk anggota crowd sesuai preset.

```js
const rt = createPreset('ketuaRt'); // fat
const kepsek = createPreset('kepalaSekolah', { bodyType: 'fat' });
const guru = createAvatar({ outfit:'batikGuru', bodyType:'chubby', scale:1 });
```

Untuk mengganti tipe, buat ulang karakter. Baca tipe aktif dengan
`avatar.userData.bodyType`. Bentuk tubuh mengubah geometri tanpa simulasi
tabrakan; periksa kontak tangan dan benda pada pose ekstrem.

### Crowd & acak
`createCrowd(tema, {count:1..64, seed, width, depth})` — deterministik;
`userData.members` = `[{avatar, preset, pose, phase}]`, pose tiap frame
dengan `poseAvatar(m.avatar, t + m.phase, m.pose)`.
Tema: `warga`, `pasar`, `sekolah_sd`, `sekolah_smp`, `sekolah_sma`,
`pramuka`, `guru`, `jalanan`, `campuran`.
`createRandomCharacter(seed, tema)` — satu tokoh acak koheren.

### Rambut (24 utama + 8 ekstra)
Katalog utama bernuansa Indonesia + universal:
`sidePart`, `curtains`, `spikes`, `curls`, `buzz`, `pompadour`,
`botakSamping`, `sisirBelakang`, `bald`, `mangkok`, `twinTails`,
`doubleBun`, `kepangDua`, `bob`, `sebahu`, `straightLong`, `waves`,
`highPony`, `ponyLow`, `braid`, `bunLow`, `konde`, `ikalIbu`,
`keritingBulat`.
Ekstra lama di `hairStylesExtra` (tetap bisa dipakai): `quiff`,
`mohawk`, `crew`, `undercut`, `messyLong`, `hime`, `dread`, `afro`.
Warna bawaan hitam alami `#1c1513`; lansia abu `#aaa6a0`, uban campur
`#6b6662`, sangat sepuh `#dedad2` lewat opsi `hair:{color}`.

### Outfit
Seragam: `sd`, `sdRok`, `smp`, `smpRok`, `sma`, `smaRok`, `pramuka`,
`pramukaRok`. Hijab: `smpHijab`, `smaHijab`, `gamis`, `dasterHijab`.
Lain: `batik`, `koko`, `sarung`, `apron`, `montir`, `ojol`, `satpam`,
`dokter`, `polisi`, `tentara`, `koki`, `pemadam`, `nelayan`, `olahraga`,
`jasHujan`, `tukang`, `kasual`, `kebaya`, `daster`, `dress`, `cardigan`, `blus`,
`blazer`, `hoodie`, `jersey`, `varsity`, `flanel`, `overall`, `jasMarun`, `jasKepsek`, `batikGuru`.
Daftar resmi: ekspor `outfitStyles`. `createOutfit(id, overrides)`.

**Aturan berhijab (wajib):** tokoh berhijab memakai pakaian panjang,
longgar, lengan panjang — outfit `smpHijab`, `smaHijab`, `gamis`, atau
`dasterHijab`. Jangan pasangkan hijab dengan rok pendek/lengan pendek.

### Aksesori
`penutup_botak` adalah penutup kepala tipis yang menyembunyikan rambut.
`attachAccessory(avatar, id, {height, color})`.
`peci`, `blangkon`, `caping`, `hijab`, `cap`, `helm_motor`,
`topi_sekolah`, `glasses_round`, `sunglasses`, `scarf`, `backpack`,
`tas_selempang`, `kumis`, `jenggot`, `anting`, `kalung`, `jam_tangan`,
`gelang`, `topi_cowboy`, `topi_bucket`, `bandana`, `ikat_kepala`,
`mahkota`, `headphone`, `pita`, `dasi_kupu`.

### Prop di tangan (10)
`attachProp(avatar, id, {hand:'R'|'L', color})` — menempel di poros
siku, mengikuti pose.
`phone`, `buku`, `nampan`, `palu`, `payung`, `tas`, `bola`, `botol`,
`sapu`, `koper`.

## Animasi

### Pose (40)
`poseAvatar(avatar, t, nama, {blendFrom, alpha, expression, seatHeight, vehicle, steer})`.
Semua dari waktu absolut; `evaluatePose(nama, t)` dan
`blendPoseOutputs(a, b, alpha)` untuk blend manual.

`idle`, `walk`, `run`, `sit`, `duduk_bersila`, `jump`, `fall`,
`menoleh_waspada`, `point`, `wave`, `cheer`, `cower`, `shrug`,
`hands-on-head`, `dance`, `salute`, `clap`, `peek`, `bertolak_pinggang`,
`pull`, `eat`, `ride_bike`, `push_cart`, `pull_luggage`, `hug`,
`pat_head`, `carry_tray`, `clutch_prop`, `hold_phone`, `wipe_tears`,
`ride_motor`, `angkat_tangan`, `bawa_tumpukan`, `memalu`, `kneel`,
`lie`, `throw`, `drive`, `enter_vehicle`, `exit_vehicle`.

Duduk di kursi interior: `poseAvatar(a, t, 'sit', {seatHeight: SEAT_HEIGHTS.kursiSekolah})`
— `SEAT_HEIGHTS = {kursiSekolah:0.47, bangku:0.44, sofa:0.64}`.
`lie`: taruh avatar di tengah `tempatTidur` menghadap berlawanan arah
tempat tidur. `drive`: beri `{vehicle, steer}` agar setir ikut berputar.

### Ekspresi wajah (24)
`smile`, `surprised`, `smirk`, `sad`, `sleep`, `laugh`, `mischief`,
`scared`, `neutral`, `happy`, `angry`, `cry`, `worried`, `love`,
`determined`, `scream`, `blushing`, `deadpan`, `wink`, `menguap`,
`meringis`, `lelah`, `side_eye`, `panicked`.
Alias nama lain di `EXPRESSION_ALIASES`.

### Detail wajah
`setFaceDetail(avatar, ['blush','sweat','freckles','eyelid','tear','bandage'])`
— bisa digabung, digambar di salinan sel ekspresi aktif; `[]` mengembalikan
wajah asli. Panggil setelah `setExpression`.

### Lip-sync dialog
`setTalking(avatar, t, {words:[{start,end,word}]})` atau
`{amplitude: 0..1 | (t)=>0..1}`. Mulut membuka per suku kata, vokal o/u
bulat, menutup di luar kata. Hanya untuk tokoh yang benar-benar
berbicara — narasi voice-over tidak lip-sync, tokoh berakting saja.

### Angin & bagian bergerak
`applyWind(object, {strength, speed, seed, mode:'height'|'flag'})`
mengembalikan `{setTime(t)}` — panggil tiap frame.
`updateMoving(asset, t)` — rotor kipas, jarum jam, bohlam lampu,
kain bendera, roda/pedal kendaraan.

## Aturan produksi yang tertanam

- Gerak, kamera, caption, dan ambient motion dari waktu absolut +
  seed; jangan pakai state yang bergantung riwayat frame.
- Kepadatan dinilai dari yang tertangkap kamera vertikal, bukan jumlah
  objek: kehidupan di foreground dan jalur kamera.
- Ekspresi berganti per beat dan harus terbaca di skala shot.
- Tokoh berhijab: pakaian panjang, longgar, lengan panjang (di atas).
- Performa HP asli belum teruji; verifikasi paket dilakukan di headless
  Chromium dari zip final setiap rilis.

## Lisensi

Kode Bang Animation dan Three.js berlisensi MIT. Semua generator
lainnya asli paket ini; tidak ada GLB/tekstur/geometri pihak ketiga.
