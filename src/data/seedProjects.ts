import type { StudioProject } from "../types/studio";

export const STUDIO_HERO_IMAGE = "/src/assets/images/studio_hero_creator_1796581486219.jpg";

export const PRODUCT_PRESETS = [
  {
    id: "preset-serum",
    label: "Serum Vitamin C",
    imageUrl: "/src/assets/images/product_serum_vitc_1796581486444.jpg",
    brief: {
      productName: "Aurora Serum Vitamin C 15% + Hyaluronic",
      category: "Skincare & Kecantikan",
      priceIdr: 89000,
      commissionRatePct: 15,
      promoText: "Beli 1 Gratis Travel Size + Gratis Ongkir",
      benefits:
        "Mencerahkan noda hitam bekas jerawat dalam 14 hari, tekstur cair cepat meresap tanpa rasa lengket, aman untuk kulit kombinasi.",
      targetAudience: "Wanita & pria usia 20-35 tahun dengan masalah kulit kusam dan bekas jerawat",
      platform: "TikTok" as const,
      format: "Review Jujur (UGC)" as const,
      tone: "Kasual & Relatable" as const,
      durationSeconds: 45,
    },
  },
  {
    id: "preset-tws",
    label: "Earbuds TWS ANC",
    imageUrl: "/src/assets/images/product_tws_earbuds_1796581486799.jpg",
    brief: {
      productName: "Volta TWS ANC Pro Low-Latency",
      category: "Elektronik & Gadget",
      priceIdr: 249000,
      commissionRatePct: 10,
      promoText: "Flash Sale Hari Ini Diskon 35% + Garansi 12 Bulan",
      benefits:
        "Active Noise Canceling hingga 38dB, baterai tahan 32 jam dengan charging case, mode gaming anti-delay 45ms, tahan percikan air IPX5.",
      targetAudience: "Pekerja komuter KRL/MRT, mahasiswa, dan gamer mobile",
      platform: "Shopee" as const,
      format: "Masalah & Solusi" as const,
      tone: "Edukatif & Terpercaya" as const,
      durationSeconds: 40,
    },
  },
  {
    id: "preset-airfryer",
    label: "Air Fryer Digital",
    imageUrl: "/src/assets/images/product_airfryer_1796581486409.jpg",
    brief: {
      productName: "Kanso Digital Air Fryer 4.5L Low Watt",
      category: "Peralatan Rumah Tangga",
      priceIdr: 549000,
      commissionRatePct: 8,
      promoText: "Voucher Toko Rp 40.000 + Gratis Kertas Baking 50 Lembar",
      benefits:
        "Hanya 650 Watt aman untuk listrik 900VA, kapasitas lega 4.5 liter, lapisan keramik anti lengket mudah dicuci, 8 preset masak otomatis.",
      targetAudience: "Ibu muda, anak kos, dan keluarga yang ingin masak renyah lebih hemat minyak",
      platform: "Reels" as const,
      format: "Unboxing Cepat" as const,
      tone: "Kasual & Relatable" as const,
      durationSeconds: 50,
    },
  },
];

export const SEED_PROJECTS: StudioProject[] = [
  {
    id: "proj-serum-vitc",
    createdAt: "2026-12-04T09:15:00.000Z",
    updatedAt: "2026-12-05T14:20:00.000Z",
    status: "Siap Rekam",
    imageUrl: "/src/assets/images/product_serum_vitc_1796581486444.jpg",
    brief: PRODUCT_PRESETS[0].brief,
    output: {
      angleSummary:
        "Menggunakan pendekatan pembuktian tekstur langsung di kulit tanpa filter berlebihan untuk membangun kepercayaan cepat bagi audiens yang sering kecewa dengan serum Vitamin C yang lengket.",
      hooks: [
        {
          title: "Hook Masalah",
          spokenLine:
            "Paling males kan pakai serum Vitamin C tapi rasanya lengket kayak lem terus bikin muka kusam?",
          visualCue:
            "Close-up wajah di cahaya jendela alami sambil meneteskan serum ke punggung tangan, tunjukkan tekstur cair yang langsung meresap.",
        },
        {
          title: "Hook Pengalaman",
          spokenLine:
            "Ini botol kedua yang beneran kepake sampai habis buat mudarin bekas jerawatku.",
          visualCue:
            "Pegang dua botol (satu hampir kosong, satu baru) dengan gerakan cepat ke arah kamera.",
        },
        {
          title: "Hook Nilai Promo",
          spokenLine:
            "Under 90 ribu udah dapet Vitamin C 15% plus Hyaluronic Acid yang nggak perih di kulit.",
          visualCue:
            "Sorot label botol dengan jari, tampilkan teks harga promo di tengah layar.",
        },
      ],
      scenes: [
        {
          segment: "Pembuka",
          timeRange: "00:00 - 00:05",
          cameraDirection: "Medium close-up sejajar mata, cahaya samping dari jendela, fokus ke wajah dan pipet serum.",
          onScreenText: "Serum Vit C anti lengket?",
          voiceover:
            "Paling males kan pakai serum Vitamin C tapi rasanya lengket di muka terus malah oksidasi?",
        },
        {
          segment: "Bukti Tekstur",
          timeRange: "00:05 - 00:16",
          cameraDirection: "Macro shot ke pipi atau punggung tangan saat meratakan 2 tetes serum.",
          onScreenText: "15% Vit C + Hyaluronic Acid",
          voiceover:
            "Nah, aku udah coba Aurora Serum ini dua minggu. Begitu diratain teksturnya langsung nyerep, ringan banget, dan nggak ada rasa cekat-cekit sama sekali.",
        },
        {
          segment: "Manfaat Utama",
          timeRange: "00:16 - 00:33",
          cameraDirection: "Rekam kondisi kulit sebelum dan sesudah pemakaian rutin di pencahayaan yang sama.",
          onScreenText: "Bekas jerawat mulai pudar",
          voiceover:
            "Karena ada Hyaluronic Acid-nya juga, kulit kerasa lembap seharian. Noda bekas jerawat yang tadinya gelap pelan-pelan mulai rata warnanya.",
        },
        {
          segment: "Penutup & CTA",
          timeRange: "00:33 - 00:45",
          cameraDirection: "Arahkan botol ke depan kamera, senyum natural, tunjuk ke pojok kiri bawah.",
          onScreenText: "Bonus Travel Size hari ini",
          voiceover:
            "Mumpung lagi ada promo beli satu gratis travel size plus gratis ongkir, langsung cek keranjang kiri bawah sebelum stoknya kehabisan.",
        },
      ],
      fullVoiceoverScript:
        "Paling males kan pakai serum Vitamin C tapi rasanya lengket di muka terus malah oksidasi? Nah, aku udah coba Aurora Serum ini dua minggu. Begitu diratain teksturnya langsung nyerep, ringan banget, dan nggak ada rasa cekat-cekit sama sekali. Karena ada Hyaluronic Acid-nya juga, kulit kerasa lembap seharian. Noda bekas jerawat yang tadinya gelap pelan-pelan mulai rata warnanya. Mumpung lagi ada promo beli satu gratis travel size plus gratis ongkir, langsung cek keranjang kiri bawah sebelum stoknya kehabisan.",
      caption:
        "Akhirnya ketemu serum Vitamin C yang beneran ringan dipakai pagi sebelum sunscreen. Nggak lengket dan noda bekas jerawat pelan-pelan memudar. Cek promo gratis travel size di keranjang ya!",
      hashtags: [
        "serumvitaminc",
        "skincareharian",
        "bekasjerawat",
        "reviewjujur",
        "racunskincare",
        "tiktokshopid",
      ],
      objections: [
        {
          question: "Kak, ini aman dipakai bareng sunscreen pagi hari?",
          answer:
            "Aman banget! Tunggu sekitar 1 menit sampai meresap sempurna, baru timpa sunscreen supaya hasilnya lebih maksimal melindungi kulit.",
        },
        {
          question: "Apakah perih untuk pemula yang baru coba Vitamin C?",
          answer:
            "Formulanya dilengkapi Hyaluronic Acid untuk menjaga kelembapan, tapi buat kulit sangat sensitif bisa mulai pakai 3 kali seminggu dulu di malam hari.",
        },
        {
          question: "Kira-kira botol 30ml habis berapa lama?",
          answer:
            "Untuk pemakaian 2-3 tetes pagi dan malam, satu botol ini awet sekitar 1,5 sampai 2 bulan pemakaian rutin.",
        },
      ],
    },
  },
  {
    id: "proj-tws-anc",
    createdAt: "2026-12-03T11:30:00.000Z",
    updatedAt: "2026-12-03T16:10:00.000Z",
    status: "Tayang",
    imageUrl: "/src/assets/images/product_tws_earbuds_1796581486799.jpg",
    brief: PRODUCT_PRESETS[1].brief,
    output: {
      angleSummary:
        "Menyoroti situasi nyata suara bising di transportasi umum atau kafe, lalu menunjukkan perubahan drastis saat mode ANC dinyalakan dengan harga ramah kantong.",
      hooks: [
        {
          title: "Hook Situasi",
          spokenLine:
            "Kerja di kafe atau naik KRL tapi suara orang ngobrol lebih kenceng dari lagu kamu?",
          visualCue:
            "Rekam suasana ramai dengan audio agak bising, lalu pasang earbuds ke telinga dan audio langsung jadi hening.",
        },
        {
          title: "Hook Fitur",
          spokenLine:
            "TWS 200 ribuan tapi udah punya Active Noise Canceling yang beneran kedap.",
          visualCue:
            "Buka tutup charging case satu tangan dekat mikrofon agar bunyi klik terdengar renyah.",
        },
        {
          title: "Hook Perbandingan",
          spokenLine:
            "Nggak perlu keluar jutaan cuma buat dapet fitur peredam bising yang nyaman di telinga.",
          visualCue:
            "Tampilkan earbuds di atas meja kerja laptop dengan pencahayaan studio rapi.",
        },
      ],
      scenes: [
        {
          segment: "Masalah Harian",
          timeRange: "00:00 - 00:06",
          cameraDirection: "Shot di area ramai/meja kerja, tampilkan ekspresi terganggu kebisingan.",
          onScreenText: "Susah fokus karena berisik?",
          voiceover:
            "Kerja di kafe atau naik kereta tapi suara sekitar bikin nggak bisa fokus dengerin meeting?",
        },
        {
          segment: "Demo ANC",
          timeRange: "00:06 - 00:18",
          cameraDirection: "Close-up tangan memasang earbuds Volta ke telinga, tambahkan transisi audio meredam.",
          onScreenText: "ANC 38dB Aktif",
          voiceover:
            "Cobain Volta TWS ANC Pro ini. Begitu mode peredam bisingnya nyala, suara mesin sama obrolan sekitar langsung teredam rapi.",
        },
        {
          segment: "Baterai & Gaming",
          timeRange: "00:18 - 00:31",
          cameraDirection: "B-roll main game di ponsel sambil pakai earbuds dan tunjukkan indikator baterai case.",
          onScreenText: "Baterai 32 Jam · Anti Delay",
          voiceover:
            "Baterainya awet sampai 32 jam sama case-nya, dan ada mode gaming biar suara langkah kaki nggak telat.",
        },
        {
          segment: "Penutup & CTA",
          timeRange: "00:31 - 00:40",
          cameraDirection: "Tunjukkan unit warna matte charcoal di telapak tangan, arahkan ke tautan produk.",
          onScreenText: "Diskon 35% + Garansi 1 Tahun",
          voiceover:
            "Lagi flash sale diskon 35 persen plus garansi resmi 12 bulan. Cek tautan produk sekarang sebelum harganya balik normal.",
        },
      ],
      fullVoiceoverScript:
        "Kerja di kafe atau naik kereta tapi suara sekitar bikin nggak bisa fokus dengerin meeting? Cobain Volta TWS ANC Pro ini. Begitu mode peredam bisingnya nyala, suara mesin sama obrolan sekitar langsung teredam rapi. Baterainya awet sampai 32 jam sama case-nya, dan ada mode gaming biar suara langkah kaki nggak telat. Lagi flash sale diskon 35 persen plus garansi resmi 12 bulan. Cek tautan produk sekarang sebelum harganya balik normal.",
      caption:
        "Solusi buat yang sering kerja dari kafe atau komuter tiap hari. ANC-nya bantu banget jaga fokus, baterai awet 32 jam, dan harganya masih sangat masuk akal!",
      hashtags: [
        "twsanc",
        "earbudsmurah",
        "gadgetharian",
        "shopeeracun",
        "wfhessentials",
        "reviewgadget",
      ],
      objections: [
        {
          question: "Bisa dipakai buat telepon atau Zoom meeting nggak?",
          answer:
            "Bisa banget, sudah ada mikrofon peredam bising panggilan sehingga suara kita tetap jernih meski di luar ruangan.",
        },
        {
          question: "Kompatibel buat HP Android dan iPhone?",
          answer:
            "Kompatibel penuh untuk Android, iPhone, tablet, maupun laptop via Bluetooth 5.3.",
        },
        {
          question: "Kalau kehujanan gerimis aman nggak?",
          answer:
            "Sudah bersertifikat IPX5 yang tahan keringat saat olahraga dan percikan gerimis ringan.",
        },
      ],
    },
  },
  {
    id: "proj-airfryer",
    createdAt: "2026-12-01T08:45:00.000Z",
    updatedAt: "2026-12-02T10:00:00.000Z",
    status: "Draf",
    imageUrl: "/src/assets/images/product_airfryer_1796581486409.jpg",
    brief: PRODUCT_PRESETS[2].brief,
    output: {
      angleSummary:
        "Menjawab kekhawatiran paling besar pembeli rumah tangga di Indonesia: takut listrik jeglek karena daya air fryer terlalu tinggi.",
      hooks: [
        {
          title: "Hook Kekhawatiran Listrik",
          spokenLine:
            "Mau beli air fryer tapi takut listrik rumah 900 watt langsung jeglek pas dinyalain?",
          visualCue:
            "Tunjukkan meteran listrik atau langsung colokkan kabel Kanso Air Fryer ke stopkontak dapur.",
        },
        {
          title: "Hook Hasil Masakan",
          spokenLine:
            "Kentang sama ayam bisa serenyah ini tanpa minyak seliter di wajan.",
          visualCue:
            "Tarik keranjang air fryer yang baru matang dengan uap tipis dan bunyi kriuk saat dipotong.",
        },
        {
          title: "Hook Kapasitas",
          spokenLine:
            "Bentuknya ringkas di meja dapur tapi muat seekor ayam potong sekaligus.",
          visualCue:
            "Masukkan ayam atau potongan kentang penuh ke dalam keranjang 4.5 liter.",
        },
      ],
      scenes: [
        {
          segment: "Pembuka",
          timeRange: "00:00 - 00:07",
          cameraDirection: "Medium shot di dapur terang, tampilkan air fryer di samping toples bumbu.",
          onScreenText: "Aman buat listrik 900VA?",
          voiceover:
            "Banyak yang nanya, air fryer 4,5 liter gini bikin listrik rumah 900 watt langsung jeglek nggak sih?",
        },
        {
          segment: "Unboxing & Watt",
          timeRange: "00:07 - 00:22",
          cameraDirection: "Close-up panel sentuh digital menyala dan bagian dalam keranjang anti lengket.",
          onScreenText: "Cuma 650 Watt · Kapasitas 4.5L",
          voiceover:
            "Yang Kanso ini dayanya cuma 650 watt, jadi aman banget buat rumah tangga standar atau anak kos. Panelnya sudah sentuh digital dengan 8 menu otomatis.",
        },
        {
          segment: "Hasil Masak",
          timeRange: "00:22 - 00:38",
          cameraDirection: "Tarik laci keranjang, angkat kentang keemasan dan tunjukkan bagian dalam wadah yang bersih tidak lengket.",
          onScreenText: "Anti lengket & mudah dicuci",
          voiceover:
            "Hasil panggangannya matang merata, luarnya garing tapi dalamnya tetap lembut. Nyuci keranjangnya juga gampang karena lapisannya anti lengket.",
        },
        {
          segment: "CTA Promo",
          timeRange: "00:38 - 00:50",
          cameraDirection: "Tunjukkan kertas baking bonus di samping unit air fryer.",
          onScreenText: "Voucher 40rb + Bonus Baking Paper",
          voiceover:
            "Ada voucher toko 40 ribu plus bonus 50 lembar kertas baking. Klik link di bio atau keranjang sekarang ya.",
        },
      ],
      fullVoiceoverScript:
        "Banyak yang nanya, air fryer 4,5 liter gini bikin listrik rumah 900 watt langsung jeglek nggak sih? Yang Kanso ini dayanya cuma 650 watt, jadi aman banget buat rumah tangga standar atau anak kos. Panelnya sudah sentuh digital dengan 8 menu otomatis. Hasil panggangannya matang merata, luarnya garing tapi dalamnya tetap lembut. Nyuci keranjangnya juga gampang karena lapisannya anti lengket. Ada voucher toko 40 ribu plus bonus 50 lembar kertas baking. Klik link di bio atau keranjang sekarang ya.",
      caption:
        "Akhirnya berani punya air fryer karena ketemu yang cuma 650 Watt tapi kapasitasnya lega 4.5 Liter! Masak sarapan jadi jauh lebih praktis tanpa cipratan minyak.",
      hashtags: [
        "airfryerlowwatt",
        "peralatandapur",
        "tipsmasakpraktis",
        "racunperabot",
        "reelsmasak",
        "dapurminimalis",
      ],
      objections: [
        {
          question: "Beneran aman kalau nyala bareng kulkas di listrik 900VA?",
          answer:
            "Kulkas rata-rata 100-150 Watt dan air fryer ini 650 Watt, jadi totalnya masih di kisaran 800 Watt dan aman dipakai asal alat berat lain seperti setrika dimatikan sementara.",
        },
        {
          question: "Apakah lapisan anti lengketnya cepat mengelupas?",
          answer:
            "Pakai spons halus saat mencuci dan gunakan alas kertas baking yang sudah termasuk bonus paket agar lapisannya awet bertahun-tahun.",
        },
        {
          question: "Berapa lama memanggang ayam paha atas?",
          answer:
            "Cukup pilih preset ayam di suhu 190 derajat selama 18 sampai 20 menit, tinggal balik sekali di menit ke-10.",
        },
      ],
    },
  },
];
