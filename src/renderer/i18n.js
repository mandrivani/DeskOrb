// Lightweight zero-dependency i18n dictionary for DeskOrb (id | en)
(function () {
  const DICT = {
    id: {
      locale: 'id-ID',
      // Greetings
      greet_morning: 'Selamat pagi',
      greet_afternoon: 'Selamat siang',
      greet_evening: 'Selamat sore',
      greet_night: 'Selamat malam',

      // Search & Ribbon
      search_placeholder: 'Cari aplikasi... (/)',
      undo_btn: '↩ Undo',
      items_label: 'Item',

      // Settings Modal
      settings_title: '⚙ Pengaturan DeskOrb',
      set_lang_title: 'Bahasa / Language',
      set_lang_sub: 'Pilih bahasa antarmuka DeskOrb',
      set_autostart_title: 'Autostart saat Windows nyala',
      set_autostart_sub: 'Otomatis jalankan DeskOrb ketika login Windows',
      set_full_title: 'Mulai dalam mode Fullscreen',
      set_full_sub: 'Tutupi taskbar saat pertama kali dibuka',
      set_particles_title: 'Animasi partikel wallpaper',
      set_particles_sub: 'Bintang/bokeh lembut pada live wallpaper',
      set_pstyle_title: 'Gaya Partikel Wallpaper',
      set_pstyle_sub: 'Pilih animasi latar belakang favorit',
      set_cursor_title: 'Animasi jejak kursor',
      set_cursor_sub: 'Efek komet & partikel halus mengikuti mouse',
      set_cstyle_title: 'Gaya Jejak Kursor',
      set_cstyle_sub: 'Pilih 1 dari 5 variasi animasi kursor',
      cstyle_comet: '☄ Komet & Percikan',
      cstyle_neon: '⚡ Laser Neon',
      cstyle_dots: '🫧 Gelembung Orb',
      cstyle_fire: '🔥 Bara Api',
      cstyle_stars: '✨ Bintang Kilau',
      pstyle_stars: '✨ Bintang',
      pstyle_snow: '❄ Salju',
      pstyle_fireflies: '🌟 Kunang-kunang',
      pstyle_matrix: '💚 Hacker (Matrix Rain)',
      pstyle_cyberterm: '💻 Cyber Terminal (Python)',
      set_temp_title: 'Tampilkan sensor suhu (TEMP)',
      set_temp_sub: 'Membaca dari LibreHardwareMonitor lokal (:8085), aman dari AV',
      set_display_title: 'Layar / Monitor',
      set_display_sub: 'Pilih monitor untuk menampilkan DeskOrb',
      set_iconsize_title: 'Ukuran Ikon Desktop',
      set_iconsize_sub: 'Atur kerapatan tampilan ikon',
      set_hideicons_title: 'Sembunyikan ikon/file Desktop',
      set_hideicons_sub: 'Default aktif agar tampilan bersih & rapi',
      set_adzan_title: 'Kumandangkan adzan',
      set_adzan_sub: 'Putar suara adzan merdu saat masuk waktu sholat',
      set_adzan_voice_title: 'Pilihan Melodi Adzan',
      set_adzan_voice_sub: 'Pilih 1 dari 3 lantunan adzan favorit',
      adzan_madinah: '🕌 Madinah (Merdu)',
      adzan_makkah: '🕋 Makkah (Syekh Ali Mulla)',
      adzan_alaqsa: '✨ Al-Aqsa (Lembut)',
      icon_small: 'Kecil',
      icon_medium: 'Normal',
      icon_large: 'Besar',
      set_interval_title: 'Interval Monitor Sistem',
      set_interval_sub: 'Kecepatan update CPU / RAM / TEMP',
      interval_2s: '2 detik',
      interval_5s: '5 detik',
      interval_10s: '10 detik',
      set_cache_title: 'Cache Ikon Shortcut',
      set_cache_sub: 'Bersihkan jika ada ikon yang tidak sesuai',
      btn_clear: 'Bersihkan',
      btn_done: 'Selesai',
      btn_save: 'Simpan',
      btn_cancel: 'Batal',
      btn_close: 'Tutup',

      // Dock tooltips
      tip_desktop: 'Desktop',
      tip_images: 'Image Converter (Drop ke sini!)',
      tip_docs: 'Document Converter (Drop ke sini!)',
      tip_notes: 'Quick Notes & To-Do',
      tip_sound: 'Ambient Sound',
      tip_timer: 'Focus Timer (Pomodoro)',
      tip_ytm: 'Music Player (Offline)',
      tip_movie: 'Movie Player (Offline)',
      tip_yt: 'YouTube',
      tip_dl: 'YouTube Downloader',
      tip_game: 'Neon Snake Game',
      tip_office: 'Microsoft Office Hub',
      tip_bgrm: 'AI Background Remover',
      tip_sort: 'Auto-Sort Desktop',
      tip_folder: 'Buka di Explorer',
      tip_refresh: 'Segarkan',
      tip_settings: 'Pengaturan',
      tip_add_app: 'Tambah App ke Dock',

      // Weather & Prayer
      wp_title: '⛅ Cuaca & Jadwal Sholat',
      wp_city_ph: 'Cari kota (Bandung, Surabaya...)',
      wp_auto: '📍 Auto',
      wp_feels: 'Terasa',
      wp_humid: 'Lembab',
      wp_wind: 'Angin',
      wp_wind_unit: 'km/j',
      wp_next_prefix: 'Menuju',
      wp_notify_lbl: 'Pengingat adzan',
      wp_test_adzan: '🔊 Tes Adzan',
      wp_stop_adzan: '⏹ Stop',
      wp_hijri_default: 'Metode KEMENAG RI',
      wp_loading: 'Memuat...',
      wp_offline: 'Offline',
      wp_fail: 'Gagal memuat cuaca',
      wp_arrived: 'Waktunya sholat',
      prayer_Imsak: 'Imsak',
      prayer_Fajr: 'Subuh',
      prayer_Dhuhr: 'Dzuhur',
      prayer_Asr: 'Ashar',
      prayer_Maghrib: 'Maghrib',
      prayer_Isha: 'Isya',

      // Weather conditions
      w_0_day: 'Cerah',
      w_0_night: 'Cerah Malam',
      w_1: 'Sebagian Cerah',
      w_2: 'Berawan Sebagian',
      w_3: 'Berawan',
      w_fog: 'Berkabut',
      w_drizzle: 'Gerimis',
      w_rain: 'Hujan',
      w_cold_rain: 'Hujan Dingin',
      w_snow: 'Salju',
      w_shower: 'Hujan Lokal',
      w_storm: 'Badai Petir',

      // Ambient sound
      snd_rain: 'Hujan',
      snd_ocean: 'Ombak',
      snd_focus: 'Noise Fokus',
      snd_wind: 'Angin',

      // Timer
      pomo_focus_btn: 'Fokus 25m',
      pomo_break_btn: 'Rehat 5m',
      pomo_long_btn: '15m',
      pomo_custom_ph: 'Custom menit (1-180)',
      pomo_start: '▶ Mulai',
      pomo_focus_lbl: 'Fokus',

      // Notes
      notes_tab_note: 'Catatan',
      notes_tab_todo: 'To-Do',
      notes_ph: 'Tulis catatan cepat di sini... (tersimpan otomatis)',
      todo_ph: 'Tambah tugas baru...',

      // Bookmarks
      bm_header: '🔖 Browser Bookmarks',
      bm_add: '+ Tambah',
      bm_modal_title: '🔖 Tambah Bookmark',
      bm_name_ph: 'Nama (misal: YouTube, GitHub)',
      bm_url_ph: 'Link / URL (misal: https://youtube.com)',
      bm_browser_hint: 'Pilih browser untuk membuka link',

      // Wallpaper popover
      wp_pop_title: '🖼 Custom Wallpaper',
      wp_pick_btn: 'Pilih Gambar',
      wp_reset_btn: 'Reset',
      wp_blur_lbl: 'Blur',
      wp_dim_lbl: 'Gelapkan',

      // YouTube & Downloader
      yt_search_ph: 'Cari video di YouTube atau tempel link...',
      ytm_ready: 'Siap memutar musik...',
      dl_url_ph: 'Paste link video atau playlist...',
      dl_detect_btn: '🔍 Deteksi',
      dl_save_to: 'Simpan ke:',
      dl_pick_dir: '📁 Pilih',

      // Orb
      orb_drop: 'Drop File',
      orb_here: 'di sini',
      orb_to: 'Ke:',
      orb_orig_folder: 'Folder asal',

      // Props
      props_open_folder: '📁 Buka Lokasi',
      toast_lang: 'Bahasa diubah ke Bahasa Indonesia'
    },

    en: {
      locale: 'en-US',
      // Greetings
      greet_morning: 'Good morning',
      greet_afternoon: 'Good afternoon',
      greet_evening: 'Good evening',
      greet_night: 'Good night',

      // Search & Ribbon
      search_placeholder: 'Search apps... (/)',
      undo_btn: '↩ Undo',
      items_label: 'Items',

      // Settings Modal
      settings_title: '⚙ DeskOrb Settings',
      set_lang_title: 'Language / Bahasa',
      set_lang_sub: 'Choose DeskOrb interface language',
      set_autostart_title: 'Autostart on Windows login',
      set_autostart_sub: 'Automatically launch DeskOrb when signing in',
      set_full_title: 'Start in Fullscreen mode',
      set_full_sub: 'Cover the taskbar on initial launch',
      set_particles_title: 'Wallpaper particle animation',
      set_particles_sub: 'Ambient particles over live wallpaper',
      set_pstyle_title: 'Wallpaper Particle Style',
      set_pstyle_sub: 'Pick your favorite background animation',
      set_cursor_title: 'Cursor trail animation',
      set_cursor_sub: 'Smooth comet & sparkle trail following mouse',
      set_cstyle_title: 'Cursor Trail Style',
      set_cstyle_sub: 'Pick 1 of 5 cursor animation styles',
      cstyle_comet: '☄ Comet & Sparkles',
      cstyle_neon: '⚡ Neon Laser',
      cstyle_dots: '🫧 Glowing Bubbles',
      cstyle_fire: '🔥 Fire Embers',
      cstyle_stars: '✨ Starlight',
      pstyle_stars: '✨ Stars',
      pstyle_snow: '❄ Snow',
      pstyle_fireflies: '🌟 Fireflies',
      pstyle_matrix: '💚 Hacker (Matrix Rain)',
      pstyle_cyberterm: '💻 Cyber Terminal (Python)',
      set_temp_title: 'Show CPU temperature (TEMP)',
      set_temp_sub: 'Reads local LibreHardwareMonitor (:8085), AV-safe',
      set_display_title: 'Display / Monitor',
      set_display_sub: 'Choose which monitor displays DeskOrb',
      set_iconsize_title: 'Desktop Icon Size',
      set_iconsize_sub: 'Adjust icon grid density',
      set_hideicons_title: 'Hide Desktop icons & files',
      set_hideicons_sub: 'Enabled by default for a clean workspace',
      set_adzan_title: 'Play Adhan sound',
      set_adzan_sub: 'Play melodious Adhan audio at prayer time',
      set_adzan_voice_title: 'Adhan Melody',
      set_adzan_voice_sub: 'Choose 1 of 3 Adhan recitations',
      adzan_madinah: '🕌 Madinah (Melodious)',
      adzan_makkah: '🕋 Makkah (Classic)',
      adzan_alaqsa: '✨ Al-Aqsa (Gentle)',
      icon_small: 'Small',
      icon_medium: 'Medium',
      icon_large: 'Large',
      set_interval_title: 'System Monitor Interval',
      set_interval_sub: 'CPU / RAM / TEMP refresh rate',
      interval_2s: '2 sec',
      interval_5s: '5 sec',
      interval_10s: '10 sec',
      set_cache_title: 'Shortcut Icon Cache',
      set_cache_sub: 'Clear if any icon renders incorrectly',
      btn_clear: 'Clear',
      btn_done: 'Done',
      btn_save: 'Save',
      btn_cancel: 'Cancel',
      btn_close: 'Close',

      // Dock tooltips
      tip_desktop: 'Desktop',
      tip_images: 'Image Converter (Drop here!)',
      tip_docs: 'Document Converter (Drop here!)',
      tip_notes: 'Quick Notes & To-Do',
      tip_sound: 'Ambient Sound',
      tip_timer: 'Focus Timer (Pomodoro)',
      tip_ytm: 'Music Player (Offline)',
      tip_movie: 'Movie Player (Offline)',
      tip_yt: 'YouTube',
      tip_dl: 'YouTube Downloader',
      tip_game: 'Neon Snake Game',
      tip_office: 'Microsoft Office Hub',
      tip_bgrm: 'AI Background Remover',
      tip_sort: 'Auto-Sort Desktop',
      tip_folder: 'Open in Explorer',
      tip_refresh: 'Refresh',
      tip_settings: 'Settings',
      tip_add_app: 'Add App to Dock',

      // Weather & Prayer
      wp_title: '⛅ Weather & Prayer Times',
      wp_city_ph: 'Search city (Jakarta, London...)',
      wp_auto: '📍 Auto',
      wp_feels: 'Feels',
      wp_humid: 'Humidity',
      wp_wind: 'Wind',
      wp_wind_unit: 'km/h',
      wp_next_prefix: 'Next:',
      wp_notify_lbl: 'Prayer reminder',
      wp_test_adzan: '🔊 Test Adhan',
      wp_stop_adzan: '⏹ Stop',
      wp_hijri_default: 'KEMENAG RI Method',
      wp_loading: 'Loading...',
      wp_offline: 'Offline',
      wp_fail: 'Failed to load weather',
      wp_arrived: 'It is time for',
      prayer_Imsak: 'Imsak',
      prayer_Fajr: 'Fajr',
      prayer_Dhuhr: 'Dhuhr',
      prayer_Asr: 'Asr',
      prayer_Maghrib: 'Maghrib',
      prayer_Isha: 'Isha',

      // Weather conditions
      w_0_day: 'Clear',
      w_0_night: 'Clear Night',
      w_1: 'Mostly Clear',
      w_2: 'Partly Cloudy',
      w_3: 'Cloudy',
      w_fog: 'Foggy',
      w_drizzle: 'Drizzle',
      w_rain: 'Rain',
      w_cold_rain: 'Freezing Rain',
      w_snow: 'Snow',
      w_shower: 'Rain Showers',
      w_storm: 'Thunderstorm',

      // Ambient sound
      snd_rain: 'Rain',
      snd_ocean: 'Ocean',
      snd_focus: 'Focus Noise',
      snd_wind: 'Wind',

      // Timer
      pomo_focus_btn: 'Focus 25m',
      pomo_break_btn: 'Break 5m',
      pomo_long_btn: '15m',
      pomo_custom_ph: 'Custom minutes (1-180)',
      pomo_start: '▶ Start',
      pomo_focus_lbl: 'Focus',

      // Notes
      notes_tab_note: 'Notes',
      notes_tab_todo: 'To-Do',
      notes_ph: 'Write quick notes here... (auto-saved)',
      todo_ph: 'Add a new task...',

      // Bookmarks
      bm_header: '🔖 Browser Bookmarks',
      bm_add: '+ Add',
      bm_modal_title: '🔖 Add Bookmark',
      bm_name_ph: 'Name (e.g. YouTube, GitHub)',
      bm_url_ph: 'Link / URL (e.g. https://youtube.com)',
      bm_browser_hint: 'Select browser to open links',

      // Wallpaper popover
      wp_pop_title: '🖼 Custom Wallpaper',
      wp_pick_btn: 'Choose Image',
      wp_reset_btn: 'Reset',
      wp_blur_lbl: 'Blur',
      wp_dim_lbl: 'Dim',

      // YouTube & Downloader
      yt_search_ph: 'Search YouTube or paste a link...',
      ytm_ready: 'Ready to play music...',
      dl_url_ph: 'Paste video or playlist URL...',
      dl_detect_btn: '🔍 Detect',
      dl_save_to: 'Save to:',
      dl_pick_dir: '📁 Browse',

      // Orb
      orb_drop: 'Drop File',
      orb_here: 'here',
      orb_to: 'To:',
      orb_orig_folder: 'Source folder',

      // Props
      props_open_folder: '📁 Open Location',
      toast_lang: 'Language switched to English'
    }
  };

  function getPack(lang) {
    return DICT[lang === 'en' ? 'en' : 'id'];
  }

  window.DeskOrbI18n = {
    t(key, lang) {
      const p = getPack(lang);
      return p[key] !== undefined ? p[key] : (DICT.id[key] ?? key);
    },
    applyDom(lang) {
      const code = lang === 'en' ? 'en' : 'id';
      const p = getPack(code);
      document.documentElement.lang = code;

      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const k = el.getAttribute('data-i18n');
        if (p[k] !== undefined) el.textContent = p[k];
      });
      document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
        const k = el.getAttribute('data-i18n-placeholder');
        if (p[k] !== undefined) el.setAttribute('placeholder', p[k]);
      });
      document.querySelectorAll('[data-i18n-title]').forEach((el) => {
        const k = el.getAttribute('data-i18n-title');
        if (p[k] !== undefined) el.setAttribute('title', p[k]);
      });
    }
  };
})();
