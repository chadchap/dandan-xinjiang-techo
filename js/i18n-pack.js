/**
 * i18n-pack.js (v6.4)
 * Complete Trilingual Pack: Traditional Cantonese (zh), Natural Japanese (jp), Idiomatic Thai (th)
 * Covers: Page 1 MP4 Cover Splash, Masthead, Navigator, Day 1-9 Reader Digests,
 * Section Headings, Contact Sheet, Smart 🔗 Links, Travel Database, Floating Dock & Footer.
 */
(function () {
  'use strict';

  const UI = {
    zh: {
      lang_name: '中文',
      html_lang: 'zh-Hant-HK',
      lang_switch_label: '語言・言語・ภาษา',
      lang_toast: '已切換為繁體中文',
      vertical_tag: '新疆冬旅・蛋蛋手帳',

      // Page 1 MP4 Cover Splash
      splash_issue: 'XINJIANG WINTER TECHO · VOL. 01',
      splash_lang_label: '選擇顯示語言 · LANGUAGE · ภาษา',
      splash_unmute: '開啟配樂',
      splash_mute: '靜音',
      splash_skip: '進入手帳 →',
      splash_play_fallback: '▶ 播放 15 秒封面片',
      splash_enter_fallback: '直接進入手帳 →',
      splash_title_main: '蛋蛋ちゃん の 手帳',
      splash_title_sub: '新疆冬旅篇',
      splash_ed_lead: '由烏魯木齊紅眼落地、禾木粉雪木屋、喀納斯冰湖，一路跨過賽里木湖藍冰與果子溝大橋，寫到伊寧六星街藍窗框。',
      splash_timer_init: '封面影片播放中 · 播完自動翻開手帳',
      splash_timer_rem: '封面影片播放中（餘 {rem} 秒）· 播完自動翻開手帳',
      splash_enter_desktop: '立即翻開手帳 →',
      splash_bubble_cta: '「要走的不會留，跟我一 click 即走，登入我嘅旅程 ✈️」',
      splash_bubble_hint: '點氣泡即刻出發 · Day 1–12',

      // Masthead & Top Bar
      book_chip: '新疆第 {n} 本 · 12 日冬季環線',
      verified_date_prefix: '資料查證',
      masthead_title: '《蛋蛋ちゃん の 手帳・新疆篇》',
      masthead_period: '2027.02.19–03.02 北疆＋伊犁 12 日',
      masthead_photos: '{n} 張實拍',
      masthead_pitfalls_btn: '{n} 項冬季避雷 →',
      masthead_replay: '▶ 重播封面',
      masthead_presentation: '🎬 公開簡報版 →',
      tab_diary: '蛋蛋原汁原味手帳',
      tab_travel_db: '實戰攻略庫',

      // Day Navigator & Roadmap
      roadmap_open: '12 日路線總覽',
      roadmap_close: '收起路線總覽',
      passport_stamps: '集章護照 {n}/12',
      status_reading: '正在閱讀',
      status_published: '已收錄',
      status_pilot: '試閱版',
      status_upcoming: '待續篇',
      stay_prefix: '住：',
      toast_switched_day: '已翻到 Day {d} 手帳',

      // Header & Quick Bar
      series_pill: '蛋蛋ちゃん の 新疆手帳 · Day {d}',
      stamp_done: '✓ 已集章',
      stamp_tap: '點我集章',
      toast_stamp_add: '已蓋上 Day {d}「{p}」紀念章！',
      toast_stamp_remove: '已取消 Day {d} 印章',
      quick_lookup: 'Day {d} 速查：{food} 間餐廳 · {hotels} 住宿 ·',
      quick_pitfalls: '⚠️ {n} 項避雷',
      quick_open_list: '開本日清單 ({n}) →',
      quick_pitfalls_only: '只睇本日避雷',

      // Diary & Contact Sheet
      contact_sheet_title: 'CONTACT SHEET · 今日相簿（{n} 張）',
      contact_sheet_swipe: '橫掃預覽 · ',
      contact_sheet_tap: '點相放大',
      palette_label: '今日色票',
      table_scroll_hint: '← 左右滑動睇完整表格 →',
      flip_prev_dir: '← 上一日',
      flip_next_dir: '下一日 →',
      flip_db_dir: '實戰攻略庫',
      flip_db_label: '{cities} 城市 · {pitfalls} 項冬季避雷',
      flip_pitfall_dir: '開 Day {d} 避雷清單 →',
      flip_pitfall_label: '{p} 項避雷 · 共 {t} 筆攻略',
      flip_restart_dir: '從頭重溫 →',
      flip_restart_label: '回到 Day 1 烏魯木齊',
      appendix_summary: '資料附錄 · 行程查證來源與原稿備忘（Day {d}）',
      appendix_toggle: '展開 ▾',
      appendix_verified: '✓ 原稿完整歸檔（SHA-256 {sha}）',
      appendix_disclaimer: '本頁景點、交通、門票、住宿與餐廳資訊均按冬季最新公開資料查證整理，出發前建議再覆核當日路況與營業時間。',
      btn_view_raw_md: '檢視原始 .md',
      btn_grok_page: 'Grok 原版 Page',
      btn_copy_raw_md: '複製原稿 Markdown',
      btn_open_day_db: '開 Day {d} 旅遊清單 →',
      snaps_eyebrow: "TODAY'S SNAPS · 今日のスナップ",
      snaps_count: '{n} 張旅拍與生活碎片',

      // Section Kind Titles (used in JP/TH or fallback)
      sec_timeline: '今日行程',
      sec_outfit: '今日穿搭',
      sec_tips_for_chad: '寫俾你的冬旅貼士',
      sec_reflection: '今日小記與反省',
      sec_preview_or_summary: '明日預告與小結',
      sec_basic_info: '基本行程資訊',
      sec_photos: '相片紀錄附錄',
      sec_travel_db_summary: '當日旅遊重點摘要',
      sec_sources: '查證來源',
      sec_tbd: '待核實備忘',

      // Smart 🔗 Links
      link_map_prefix: '地圖：',
      link_google_maps: 'Google 地圖',
      link_amap: '高德地圖導航',
      link_nonno: 'non-no 穿搭參考',
      link_nicola: 'nicola 冬裝參考',
      link_seventeen: 'Seventeen 穿搭參考',
      link_source_prefix: '來源：',
      link_fallback: '查看連結',

      // Travel Database
      db_title: '實戰攻略庫',
      db_count_meta: 'DAY 1–{maxDay} · {cities} 城 · {pitfalls} 避雷',
      db_sub: '從蛋蛋原稿實景整理；點 <strong>☆ 收藏</strong> 即可組裝私人出發清單。',
      db_scope_banner: '正在檢視 <strong>Day {d}</strong> 專屬攻略（{n} 筆）',
      db_back_day: '← 返回 Day {d} 日記',
      db_show_all_days: '睇全部 Day 1–{maxDay}',
      db_search_placeholder: '搜尋店名、酒店、價錢、避雷…',
      db_btn_checklist: '出發清單',
      db_btn_pitfall: '避雷專用 ({n})',
      db_btn_pitfall_high: '🔥 硬性高危 ({n})',
      db_btn_saved: '⭐ 已收藏 ({n})',
      db_all_cities: '全部城市 ({n})',
      db_showing: '顯示：<strong>{label}</strong>（共 <strong>{n}</strong> 筆）',
      db_clear_filters: '清除篩選',
      db_export_menu: '⋯ 匯出 ▾',
      db_export_md: '⬇️ 匯出清單 (.md)',
      db_export_json_filtered: '匯出篩選 JSON ({n})',
      db_export_json_all: '匯出全部 JSON',
      db_view_json_api: '檢視 JSON API',
      db_empty: '未找到符合目前篩選條件嘅紀錄，試下切換城市、關閉篩選或清空搜尋詞。',
      db_star_saved: '★ 已收藏',
      db_star_add: '☆ 收藏',
      db_btn_copy_addr: '複製地址',
      db_btn_amap: '高德導航',
      db_btn_copy_route: '複製路線',
      db_btn_call: '致電',
      db_btn_jump_day: 'Day {d} 原文 →',
      db_callout_high: '高危避雷',
      db_callout_caution: '實戰提醒',
      db_callout_note: '實戰筆記',
      db_cat_all: '全部',
      db_cat_restaurants: '餐廳',
      db_cat_hotels: '住宿',
      db_cat_attractions: '景點',
      db_cat_destinations: '路線',
      db_cat_packing_and_tips: '貼士',
      db_badge_destinations: '地區路線',
      db_badge_restaurants: '餐廳美食',
      db_badge_hotels: '酒店住宿',
      db_badge_attractions: '景點實景',
      db_badge_packing_and_tips: '穿搭避雷',
      db_kv_route: '路線',
      db_kv_transport: '交通',
      db_kv_price: '價錢',
      db_kv_weather: '天氣',
      db_kv_address: '地址',
      db_kv_dishes: '招牌菜',
      db_kv_hours: '營業',
      db_kv_phone: '電話',
      db_kv_region: '地區',
      db_kv_room: '房型',
      db_kv_heating: '暖氣',
      db_kv_ticket: '門票',
      db_kv_open: '開放',
      db_kv_category: '分類',
      db_kv_temp: '氣溫',
      db_kv_detail: '詳情',
      db_filter_all_days: 'Day 1–{maxDay} 全部',
      db_filter_saved: '已收藏',
      db_filter_pitfall: '避雷專用',
      db_filter_pitfall_high: '高危避雷',

      // Floating Dock & Footer
      dock_quick_title: '快速切換日記（Day 1–{n}）',
      dock_day_btn: 'D{d} 換日',
      dock_back_day: '回 Day {d}',
      dock_open_db: '實戰攻略庫',
      dock_open_pitfalls: '避雷清單',
      footer_brand: '蛋蛋ちゃん の 新疆冬旅手帳',
      footer_sub: '北疆與伊犁實景紀錄',
      footer_updated: '更新 {date}',
      footer_note: '把冬日裡踩過的雪、喝過的熱鹹奶茶、遇見的藍冰與街角光影，一頁一頁好好收進手帳裡。',
      toast_copied: '已複製到剪貼簿',
      toast_saved_add: '已加入 ⭐ 私人出發清單（本機自動保存）',
      toast_saved_rm: '已從收藏清單移除',
      toast_addr_copied: '已複製店名與地址，可直接貼入滴滴／高德地圖！',
      toast_route_copied: '已複製路線與交通避雷備忘！',

      // Legacy Studio / Admin Keys
      char_studio_eyebrow: '01 · 永久人物 ID × 實時成長演進系統',
      char_studio_title: '蛋蛋ちゃん 漸進精修・實時成長與 Canon 防走樣鎖',
      perm_link_label: '永久主連結（升版／跨日永不變動）',
      preview_link_label: '版本／指定日預覽連結',
      copy_btn: '複製連結',
      rollback_v1_btn: '一鍵回滾 v1.0',
      add_rev_btn: '+ 新增改進版',
      test_fallback_btn: '測試破圖降級',
      export_json_btn: '匯出 JSON',
      import_json_btn: '匯入 JSON',
      reset_local_btn: '重置本機記錄',
      dna_section_title: 'LOCKED CANON DNA（嚴禁走樣紅線）',
      expr_section_title: '官方 6 格表情同步（點擊即時切換 Q 版表情）',
      diff_section_title: 'Before / After 版本欄位對比',
      outfit_card_title: '今日のコーデ · 實景穿搭＋室內外切換',
      closeup_title: '每日面部微特徵特寫成長檔（點擊放大檢視細節）',
      timeline_title: '今日のタイムライン',
      map_title: '行過嘅路',
      diary_title: '02 · 實景互動行程手記（含美食與實住評測）',
      tips_title: '寫俾 Chad & Nicha｜今日冬季實戰貼士',
      reflection_title: '今日の反省',
      footer_sync_label: '頁首／頁尾統一更新日期'
    },

    jp: {
      lang_name: '日本語',
      html_lang: 'ja',
      lang_switch_label: '言語・語言・ภาษา',
      lang_toast: '日本語に切り替えました',
      vertical_tag: '新疆冬旅・蛋蛋手帳',

      // Page 1 MP4 Cover Splash
      splash_issue: 'XINJIANG WINTER TECHO · VOL. 01',
      splash_lang_label: '言語を選択 · LANGUAGE · ภาษา',
      splash_unmute: '音楽をオン',
      splash_mute: 'ミュート',
      splash_skip: '手帳を開く →',
      splash_play_fallback: '▶ 15秒カバー動画を再生',
      splash_enter_fallback: 'そのまま手帳を開く →',
      splash_title_main: '蛋蛋ちゃん の 手帳',
      splash_title_sub: '新疆冬旅編',
      splash_ed_lead: 'ウルムチの深夜着から、禾木のパウダースノーと丸太小屋、氷結のカナス湖、サイラム湖の青い氷、そして伊寧の青い窓辺までを綴った冬旅フォトダイアリー。',
      splash_timer_init: 'カバー動画再生中 · 終了後に自動で開きます',
      splash_timer_rem: 'カバー動画再生中（残り {rem} 秒）· 終了後に自動で開きます',
      splash_enter_desktop: '今すぐ手帳を開く →',
      splash_bubble_cta: '「去るものは追わず、ワンクリックで今すぐ私の旅へ ✈️」',
      splash_bubble_hint: 'タップして出発 · Day 1–12 手帳を開く',

      // Masthead & Top Bar
      book_chip: '新疆 第{n}冊 · 12日間冬周遊',
      verified_date_prefix: '確認日',
      masthead_title: '《蛋蛋ちゃん の 手帳・新疆編》',
      masthead_period: '2027.02.19–03.02 北疆＋イリ 12日間',
      masthead_photos: '写真 {n} 枚',
      masthead_pitfalls_btn: '冬旅の注意点 {n} 件 →',
      masthead_replay: '▶ カバー動画',
      masthead_presentation: '🎬 公開プレゼン →',
      tab_diary: '旅のフォトダイアリー',
      tab_travel_db: '旅の実用データベース',

      // Day Navigator & Roadmap
      roadmap_open: '12日間ルート一覧',
      roadmap_close: 'ルート一覧を閉じる',
      passport_stamps: 'スタンプ帳 {n}/12',
      status_reading: '閲覧中',
      status_published: '収録済',
      status_pilot: 'プレビュー',
      status_upcoming: '準備中',
      stay_prefix: '宿：',
      toast_switched_day: 'Day {d} のページを開きました',

      // Header & Quick Bar
      series_pill: '蛋蛋ちゃん の 新疆手帳 · Day {d}',
      stamp_done: '✓ 押印済',
      stamp_tap: 'スタンプを押す',
      toast_stamp_add: 'Day {d}「{p}」のスタンプを押しました！',
      toast_stamp_remove: 'Day {d} のスタンプを外しました',
      quick_lookup: 'Day {d} 早見：グルメ {food} 件 · 宿 {hotels} 件 ·',
      quick_pitfalls: '⚠️ 注意点 {n} 件',
      quick_open_list: '今日のリスト ({n}) →',
      quick_pitfalls_only: '注意点だけ見る',

      // Diary & Contact Sheet
      contact_sheet_title: 'CONTACT SHEET · 今日の写真（{n} 枚）',
      contact_sheet_swipe: '横スワイプ · ',
      contact_sheet_tap: 'タップで拡大',
      palette_label: '今日の配色',
      table_scroll_hint: '← 横にスクロールして全体を見る →',
      flip_prev_dir: '← 前の日',
      flip_next_dir: '次の日 →',
      flip_db_dir: '旅の実用データベース',
      flip_db_label: '{cities} 都市 · 冬旅の注意点 {pitfalls} 件',
      flip_pitfall_dir: 'Day {d} の注意点を見る →',
      flip_pitfall_label: '注意点 {p} 件 · 計 {t} 件',
      flip_restart_dir: '最初から読み返す →',
      flip_restart_label: 'Day 1 ウルムチへ戻る',
      appendix_summary: '資料付録 · 確認ソース＆原文メモ（Day {d}）',
      appendix_toggle: '開く ▾',
      appendix_verified: '✓ 原文アーカイブ確認済（SHA-256 {sha}）',
      appendix_disclaimer: '掲載の交通・チケット・宿泊・グルメ情報は冬季の最新公開データをもとに確認・整理しています。出発前に当日の道路状況や営業時間もあわせてご確認ください。',
      btn_view_raw_md: '原文 .md を開く',
      btn_grok_page: 'Grok 原版ページ',
      btn_copy_raw_md: '原文をコピー',
      btn_open_day_db: 'Day {d} 実用リスト →',
      snaps_eyebrow: "TODAY'S SNAPS · 今日のスナップ",
      snaps_count: '旅の断片 {n} 枚',

      // Section Kind Titles
      sec_timeline: '今日のタイムライン',
      sec_outfit: '今日のコーデ',
      sec_tips_for_chad: '旅のアドバイス＆メモ',
      sec_reflection: '今日のふりかえり',
      sec_preview_or_summary: '明日の予告＆まとめ',
      sec_basic_info: '基本スケジュール',
      sec_photos: '写真アーカイブ付録',
      sec_travel_db_summary: '本日の実用データまとめ',
      sec_sources: '参考ソース',
      sec_tbd: '確認待ちメモ',

      // Smart 🔗 Links
      link_map_prefix: '地図：',
      link_google_maps: 'Google マップ',
      link_amap: '高徳地図ナビ',
      link_nonno: 'non-no コーデ参考',
      link_nicola: 'nicola 冬服参考',
      link_seventeen: 'Seventeen 参考',
      link_source_prefix: '出典：',
      link_fallback: 'リンクを開く',

      // Travel Database
      db_title: '旅の実用データベース',
      db_count_meta: 'DAY 1–{maxDay} · {cities} 都市 · 注意点 {pitfalls} 件',
      db_sub: '実際の新疆旅記録から整理。<strong>☆ 保存</strong> で自分だけの持ち歩きリストを作れます。',
      db_scope_banner: '<strong>Day {d}</strong> のスポット・注意点のみ表示中（{n} 件）',
      db_back_day: '← Day {d} 日記へ戻る',
      db_show_all_days: '全日程 Day 1–{maxDay} を見る',
      db_search_placeholder: '店名・ホテル・料金・注意点で検索…',
      db_btn_checklist: 'リストをコピー',
      db_btn_pitfall: '注意点のみ ({n})',
      db_btn_pitfall_high: '🔥 要注意 ({n})',
      db_btn_saved: '⭐ 保存済 ({n})',
      db_all_cities: 'すべての都市 ({n})',
      db_showing: '表示中：<strong>{label}</strong>（計 <strong>{n}</strong> 件）',
      db_clear_filters: '条件クリア',
      db_export_menu: '⋯ 書き出し ▾',
      db_export_md: '⬇️ チェックリスト (.md)',
      db_export_json_filtered: '抽出JSONを保存 ({n})',
      db_export_json_all: '全件JSONを保存',
      db_view_json_api: 'JSON API を見る',
      db_empty: '条件に一致する記録がありません。都市やフィルターを切り替えてみてください。',
      db_star_saved: '★ 保存済',
      db_star_add: '☆ 保存',
      db_btn_copy_addr: '住所コピー',
      db_btn_amap: '高徳ナビ',
      db_btn_copy_route: 'ルートコピー',
      db_btn_call: '電話',
      db_btn_jump_day: 'Day {d} の日記へ →',
      db_callout_high: '要注意ポイント',
      db_callout_caution: '現地アドバイス',
      db_callout_note: '旅メモ',
      db_cat_all: 'すべて',
      db_cat_restaurants: 'グルメ',
      db_cat_hotels: '宿・ホテル',
      db_cat_attractions: '観光地',
      db_cat_destinations: '移動ルート',
      db_cat_packing_and_tips: '防寒・Tips',
      db_badge_destinations: '移動ルート',
      db_badge_restaurants: 'グルメ',
      db_badge_hotels: '宿・ホテル',
      db_badge_attractions: 'スポット',
      db_badge_packing_and_tips: '防寒・Tips',
      db_kv_route: 'ルート',
      db_kv_transport: '移動',
      db_kv_price: '料金',
      db_kv_weather: '天気',
      db_kv_address: '住所',
      db_kv_dishes: '看板料理',
      db_kv_hours: '営業時間',
      db_kv_phone: '電話',
      db_kv_region: 'エリア',
      db_kv_room: '客室',
      db_kv_heating: '暖房',
      db_kv_ticket: '入場料',
      db_kv_open: '開放時間',
      db_kv_category: '分類',
      db_kv_temp: '気温',
      db_kv_detail: '詳細',
      db_filter_all_days: 'Day 1–{maxDay} すべて',
      db_filter_saved: '保存済',
      db_filter_pitfall: '注意点のみ',
      db_filter_pitfall_high: '要注意',

      // Floating Dock & Footer
      dock_quick_title: '日程を切り替え（Day 1–{n}）',
      dock_day_btn: 'D{d} 日程',
      dock_back_day: 'Day {d} へ戻る',
      dock_open_db: '実用DB',
      dock_open_pitfalls: '注意点リスト',
      footer_brand: '蛋蛋ちゃん の 新疆冬旅手帳',
      footer_sub: '北疆・イリ冬旅フォト記録',
      footer_updated: '更新 {date}',
      footer_note: '冬に踏みしめた雪、あたたかい塩ミルクティー、青い氷と街角の光を、1ページずつ大切に綴った旅の手帳。',
      toast_copied: 'クリップボードにコピーしました',
      toast_saved_add: '⭐ マイリストに保存しました',
      toast_saved_rm: '保存リストから削除しました',
      toast_addr_copied: '店名と住所をコピーしました！',
      toast_route_copied: 'ルートと移動メモをコピーしました！',

      // Legacy Studio / Admin Keys
      char_studio_eyebrow: '01 · 固定ID × リアルタイム成長システム',
      char_studio_title: '蛋蛋ちゃん 段階ブラッシュアップ＆公式DNAロック',
      perm_link_label: '永久固定リンク（更新しても不変）',
      preview_link_label: 'バージョン・日付プレビュー',
      copy_btn: 'コピー',
      rollback_v1_btn: 'v1.0へロールバック',
      add_rev_btn: '+ 改良版を追加',
      test_fallback_btn: '画像エラー退避テスト',
      export_json_btn: 'JSON書出',
      import_json_btn: 'JSON読込',
      reset_local_btn: '保存を初期化',
      dna_section_title: 'LOCKED CANON DNA（崩れ防止ルール）',
      expr_section_title: '公式6表情シート連動（クリックでミニキャラ切替）',
      diff_section_title: 'Before / After バージョン差分比較',
      outfit_card_title: '今日のコーデ · 屋外／室内モード切替',
      closeup_title: '毎日の顔パーツ微細成長ポートレート',
      timeline_title: '今日のタイムライン',
      map_title: '歩いたルート',
      diary_title: '02 · 旅のフォトダイアリー',
      tips_title: '冬旅実践メモ',
      reflection_title: '今日の反省',
      footer_sync_label: 'ヘッダー・フッター統一更新日'
    },

    th: {
      lang_name: 'ไทย',
      html_lang: 'th',
      lang_switch_label: 'ภาษา · 語言',
      lang_toast: 'เปลี่ยนเป็นภาษาไทยเรียบร้อยแล้ว',
      vertical_tag: 'DANDAN · XINJIANG',

      // Page 1 MP4 Cover Splash — Idiomatic Thai Travel Journal Tone
      splash_issue: 'XINJIANG WINTER TECHO · VOL. 01',
      splash_lang_label: 'เลือกภาษาที่ต้องการ · LANGUAGE',
      splash_unmute: 'เปิดเสียงเพลง',
      splash_mute: 'ปิดเสียง',
      splash_skip: 'เข้าสู่สมุดบันทึก →',
      splash_play_fallback: '▶ เล่นวิดีโอหน้าปก 15 วิ',
      splash_enter_fallback: 'เปิดสมุดบันทึกเลย →',
      splash_title_main: 'ซินเจียง ไดอารี่',
      splash_title_sub: 'ฉบับตั้นตั้น · ฤดูหนาว',
      splash_ed_lead: 'จากไฟลต์ดึกที่อุรุมชี กระท่อมไม้กลางหิมะฟูที่เหอมู่ ทะเลสาบน้ำแข็งคานาสือ ข้ามสู่ผืนน้ำแข็งสีฟ้าแห่งทะเลสาบไซหลี่มู่ จนถึงตรอกหน้าต่างสีฟ้าที่อี้หนิง',
      splash_timer_init: 'กำลังเล่นวิดีโอหน้าปก · จบแล้วเปิดสมุดให้อัตโนมัติ',
      splash_timer_rem: 'กำลังเล่นวิดีโอหน้าปก (เหลือ {rem} วิ) · จบแล้วเปิดสมุดอัตโนมัติ',
      splash_enter_desktop: 'เปิดสมุดบันทึกเลย →',
      splash_bubble_cta: '「คนจะไปรั้งไว้ไม่อยู่… คลิกเดียวตามตั้นตั้นออกเดินทางเลย ✈️」',
      splash_bubble_hint: 'แตะกล่องข้อความเพื่อเปิดสมุด Day 1–12',

      // Masthead & Top Bar
      book_chip: 'ซินเจียง เล่ม {n} · รูทหน้าหนาว 12 วัน',
      verified_date_prefix: 'อัปเดตข้อมูล',
      masthead_title: 'สมุดบันทึก ซินเจียง ฉบับตั้นตั้น',
      masthead_period: '19 ก.พ.–2 มี.ค. 2027 ซินเจียงเหนือ + อีหลี 12 วัน',
      masthead_photos: '{n} ภาพจริง',
      masthead_pitfalls_btn: 'เช็กลิสต์กันพลาด {n} ข้อ →',
      masthead_replay: '▶ ดูหน้าปกอีกครั้ง',
      masthead_presentation: '🎬 โหมดพรีเซนต์ →',
      tab_diary: 'บันทึกการเดินทาง',
      tab_travel_db: 'คลังข้อมูล & กันพลาด',

      // Day Navigator & Roadmap
      roadmap_open: 'ภาพรวมรูท 12 วัน',
      roadmap_close: 'ซ่อนภาพรวมรูท',
      passport_stamps: 'สมุดตราประทับ {n}/12',
      status_reading: 'กำลังอ่าน',
      status_published: 'ลงครบแล้ว',
      status_pilot: 'ฉบับทดลอง',
      status_upcoming: 'รออัปเดต',
      stay_prefix: 'ที่พัก: ',
      toast_switched_day: 'เปิดบันทึก Day {d} แล้ว',

      // Header & Quick Bar
      series_pill: 'บันทึกซินเจียงของตั้นตั้น · Day {d}',
      stamp_done: '✓ ประทับแล้ว',
      stamp_tap: 'เก็บตรา',
      toast_stamp_add: 'ประทับตราที่ระลึก Day {d} “{p}” เรียบร้อย!',
      toast_stamp_remove: 'ยกเลิกตราประทับ Day {d} แล้ว',
      quick_lookup: 'สรุป Day {d}: ร้านอร่อย {food} · ที่พัก {hotels} ·',
      quick_pitfalls: '⚠️ ควรระวัง {n} ข้อ',
      quick_open_list: 'ดูลิสต์วันนี้ ({n}) →',
      quick_pitfalls_only: 'ดูเฉพาะข้อควรระวัง',

      // Diary & Contact Sheet
      contact_sheet_title: 'อัลบั้มภาพวันนี้ ({n} ภาพ)',
      contact_sheet_swipe: 'ปัดดูซ้าย-ขวา · ',
      contact_sheet_tap: 'แตะขยายภาพ',
      palette_label: 'โทนสีชุดวันนี้',
      table_scroll_hint: '← ปัดซ้าย-ขวาเพื่อดูตารางเต็ม →',
      flip_prev_dir: '← วันก่อนหน้า',
      flip_next_dir: 'วันถัดไป →',
      flip_db_dir: 'คลังข้อมูล & กันพลาด',
      flip_db_label: '{cities} เมือง · ข้อควรระวังหน้าหนาว {pitfalls} ข้อ',
      flip_pitfall_dir: 'ดูข้อควรระวัง Day {d} →',
      flip_pitfall_label: 'ควรระวัง {p} ข้อ · รวม {t} รายการ',
      flip_restart_dir: 'ย้อนอ่านตั้งแต่ต้น →',
      flip_restart_label: 'กลับไป Day 1 อุรุมชี',
      appendix_summary: 'ภาคผนวก · แหล่งอ้างอิง & บันทึกต้นฉบับ (Day {d})',
      appendix_toggle: 'เปิดดู ▾',
      appendix_verified: '✓ เก็บต้นฉบับครบถ้วน (SHA-256 {sha})',
      appendix_disclaimer: 'ข้อมูลสถานที่ การเดินทาง ค่าเข้า ที่พัก และร้านอาหารในหน้านี้ตรวจสอบจากข้อมูลฤดูหนาวล่าสุด แนะนำให้เช็กสภาพถนนและเวลาเปิด-ปิดอีกครั้งก่อนออกเดินทางจริง',
      btn_view_raw_md: 'ดูไฟล์ต้นฉบับ .md',
      btn_grok_page: 'เปิดหน้าต้นฉบับ Grok',
      btn_copy_raw_md: 'คัดลอกต้นฉบับ Markdown',
      btn_open_day_db: 'เปิดลิสต์เที่ยว Day {d} →',
      snaps_eyebrow: 'ภาพบรรยากาศวันนี้',
      snaps_count: 'ภาพเก็บตก {n} ภาพ',

      // Section Kind Titles (Pure idiomatic Thai)
      sec_timeline: 'ตารางเที่ยววันนี้',
      sec_outfit: 'ชุดเที่ยววันนี้ & โทนสี',
      sec_tips_for_chad: 'โน้ตทิปส์หน้าหนาวฝากไว้ให้',
      sec_reflection: 'ความรู้สึกเก็บตกท้ายวัน',
      sec_preview_or_summary: 'แพลนพรุ่งนี้ & สรุปท้ายวัน',
      sec_basic_info: 'ข้อมูลทริปเบื้องต้น',
      sec_photos: 'สารบัญภาพถ่าย',
      sec_travel_db_summary: 'สรุปร้านและที่เที่ยววันนี้',
      sec_sources: 'แหล่งข้อมูลอ้างอิง',
      sec_tbd: 'รายการรอเช็กหน้างาน',

      // Smart 🔗 Links
      link_map_prefix: 'แผนที่: ',
      link_google_maps: 'เปิด Google Maps',
      link_amap: 'นำทางด้วย Amap',
      link_nonno: 'เรฟแต่งตัว non-no',
      link_nicola: 'เรฟชุดกันหนาว nicola',
      link_seventeen: 'เรฟชุด Seventeen',
      link_source_prefix: 'ที่มา: ',
      link_fallback: 'เปิดลิงก์',

      // Travel Database
      db_title: 'คลังข้อมูล & เช็กลิสต์กันพลาด',
      db_count_meta: 'DAY 1–{maxDay} · {cities} เมือง · กันพลาด {pitfalls} ข้อ',
      db_sub: 'คัดข้อมูลจริงจากทริปซินเจียงของตั้นตั้น แตะ <strong>☆ บันทึก</strong> เพื่อจัดลิสต์เที่ยวส่วนตัวได้เลย',
      db_scope_banner: 'กำลังดูข้อมูลเฉพาะ <strong>Day {d}</strong> ({n} รายการ)',
      db_back_day: '← กลับไปอ่าน Day {d}',
      db_show_all_days: 'ดูทั้งหมด Day 1–{maxDay}',
      db_search_placeholder: 'ค้นหาชื่อร้าน ที่พัก ราคา หรือข้อควรระวัง…',
      db_btn_checklist: 'คัดลอกลิสต์',
      db_btn_pitfall: 'เฉพาะข้อควรระวัง ({n})',
      db_btn_pitfall_high: '🔥 ระวังพิเศษ ({n})',
      db_btn_saved: '⭐ ที่บันทึกไว้ ({n})',
      db_all_cities: 'ทุกเมือง ({n})',
      db_showing: 'กำลังแสดง: <strong>{label}</strong> (รวม <strong>{n}</strong> รายการ)',
      db_clear_filters: 'ล้างตัวกรอง',
      db_export_menu: '⋯ ส่งออก ▾',
      db_export_md: '⬇️ โหลดเช็กลิสต์ (.md)',
      db_export_json_filtered: 'โหลด JSON ที่กรอง ({n})',
      db_export_json_all: 'โหลด JSON ทั้งหมด',
      db_view_json_api: 'ดูข้อมูล JSON API',
      db_empty: 'ไม่พบข้อมูลตามเงื่อนไขที่เลือก ลองสลับเมืองหรือล้างตัวกรองดูนะ',
      db_star_saved: '★ บันทึกแล้ว',
      db_star_add: '☆ บันทึก',
      db_btn_copy_addr: 'คัดลอกที่อยู่',
      db_btn_amap: 'นำทาง Amap',
      db_btn_copy_route: 'คัดลอกเส้นทาง',
      db_btn_call: 'โทรเลย',
      db_btn_jump_day: 'อ่านบันทึก Day {d} →',
      db_callout_high: 'ระวังเป็นพิเศษ',
      db_callout_caution: 'ทิปส์หน้างาน',
      db_callout_note: 'โน้ตเพิ่มเติม',
      db_cat_all: 'ทั้งหมด',
      db_cat_restaurants: 'ร้านอร่อย',
      db_cat_hotels: 'ที่พัก',
      db_cat_attractions: 'ที่เที่ยว',
      db_cat_destinations: 'เส้นทาง',
      db_cat_packing_and_tips: 'ทิปส์ & ชุด',
      db_badge_destinations: 'เส้นทาง',
      db_badge_restaurants: 'ร้านอร่อย',
      db_badge_hotels: 'ที่พัก',
      db_badge_attractions: 'ที่เที่ยว',
      db_badge_packing_and_tips: 'ทิปส์ & ชุด',
      db_kv_route: 'เส้นทาง',
      db_kv_transport: 'การเดินทาง',
      db_kv_price: 'ราคา',
      db_kv_weather: 'อากาศ',
      db_kv_address: 'ที่อยู่',
      db_kv_dishes: 'เมนูเด็ด',
      db_kv_hours: 'เวลาเปิด',
      db_kv_phone: 'โทร',
      db_kv_region: 'ย่าน',
      db_kv_room: 'ห้องพัก',
      db_kv_heating: 'ฮีตเตอร์',
      db_kv_ticket: 'ค่าเข้า',
      db_kv_open: 'เวลาเข้าชม',
      db_kv_category: 'หมวดหมู่',
      db_kv_temp: 'อุณหภูมิ',
      db_kv_detail: 'รายละเอียด',
      db_filter_all_days: 'Day 1–{maxDay} ทั้งหมด',
      db_filter_saved: 'ที่บันทึกไว้',
      db_filter_pitfall: 'ข้อควรระวัง',
      db_filter_pitfall_high: 'ระวังพิเศษ',

      // Floating Dock & Footer
      dock_quick_title: 'สลับวันเดินทาง (Day 1–{n})',
      dock_day_btn: 'D{d} เปลี่ยนวัน',
      dock_back_day: 'กลับ Day {d}',
      dock_open_db: 'คลังข้อมูล',
      dock_open_pitfalls: 'ข้อควรระวัง',
      footer_brand: 'สมุดบันทึกเที่ยวซินเจียงฤดูหนาวของตั้นตั้น',
      footer_sub: 'บันทึกทริปจริงซินเจียงเหนือและอีหลี',
      footer_updated: 'อัปเดต {date}',
      footer_note: 'เก็บทุกย่างก้าวบนหิมะ ชานมเค็มร้อนๆ น้ำแข็งสีฟ้า และแสงยามเย็นตามมุมถนน ไว้ทีละหน้าในสมุดบันทึกเล่มนี้',
      toast_copied: 'คัดลอกเรียบร้อยแล้ว',
      toast_saved_add: 'เพิ่มเข้า ⭐ ลิสต์เที่ยวส่วนตัวแล้ว (บันทึกในเครื่องอัตโนมัติ)',
      toast_saved_rm: 'นำออกจากลิสต์ที่บันทึกแล้ว',
      toast_addr_copied: 'คัดลอกชื่อร้านและที่อยู่แล้ว นำไปวางในแอปแผนที่ได้ทันที!',
      toast_route_copied: 'คัดลอกข้อมูลเส้นทางและข้อควรระวังแล้ว!',

      // Legacy Studio / Admin Keys
      char_studio_eyebrow: '01 · ระบบ ID ถาวรและการเติบโตตามเวลาจริง',
      char_studio_title: 'ตั้นตั้น · ระบบล็อกเอกลักษณ์ตัวละครและอัปเกรดรายละเอียด',
      perm_link_label: 'ลิงก์ถาวรหลัก (ไม่เปลี่ยนแม้มีการอัปเดต)',
      preview_link_label: 'ลิงก์พรีวิวเวอร์ชันและวัน',
      copy_btn: 'คัดลอก',
      rollback_v1_btn: 'ย้อนกลับ v1.0',
      add_rev_btn: '+ เพิ่มเวอร์ชันใหม่',
      test_fallback_btn: 'ทดสอบระบบสำรองภาพ',
      export_json_btn: 'ส่งออก JSON',
      import_json_btn: 'นำเข้า JSON',
      reset_local_btn: 'รีเซ็ตข้อมูลในเครื่อง',
      dna_section_title: 'LOCKED CANON DNA (โครงหน้าและเอกลักษณ์หลัก)',
      expr_section_title: 'สีหน้ามาตรฐาน 6 แบบ (แตะเพื่อสลับตัวจิบิ)',
      diff_section_title: 'เปรียบเทียบความต่าง Before / After',
      outfit_card_title: 'ชุดวันนี้ · สลับโหมดกลางแจ้ง / ในอาคาร',
      closeup_title: 'ภาพโคลสอัปรายละเอียดใบหน้าประจำวัน',
      timeline_title: 'ตารางเที่ยววันนี้',
      map_title: 'เส้นทางที่ไปมาวันนี้',
      diary_title: '02 · บันทึกการเดินทางพร้อมภาพจริง',
      tips_title: 'ทิปส์เที่ยวหน้าหนาวฝากไว้ให้',
      reflection_title: 'ความรู้สึกเก็บตกท้ายวัน',
      footer_sync_label: 'วันที่อัปเดตตรงกันทั้งหัวและท้ายหน้า'
    }
  };

  // Localized short labels for Day 1-9 tabs & floating switcher
  const DAY_SHORT_LABELS = {
    1: { zh: '烏魯木齊', jp: 'ウルムチ', th: 'อุรุมชี' },
    2: { zh: '阿勒泰·元宵', jp: 'アルタイ・元宵', th: 'อัลไต·โคมไฟ' },
    3: { zh: '禾木雪村', jp: '禾木雪村', th: 'หมู่บ้านเหอมู่' },
    4: { zh: '禾木滑雪', jp: '禾木スキー', th: 'สกีเหอมู่' },
    5: { zh: '喀納斯冰湖', jp: 'カナス氷湖', th: 'คานาสือ' },
    6: { zh: '布爾津收官', jp: 'ブルジン', th: 'ปู้เอ่อร์จิน' },
    7: { zh: '魔鬼城·奎屯', jp: '魔鬼城・奎屯', th: 'เมืองปีศาจ' },
    8: { zh: '賽里木湖藍冰', jp: 'サイラム湖', th: 'ไซหลี่มู่' },
    9: { zh: '果子溝·伊寧', jp: '果子溝・伊寧', th: 'อี้หนิง' }
  };

  // Localized city names for Travel Database city filter strip
  const CITY_LABELS = {
    '烏魯木齊': { jp: 'ウルムチ', th: 'อุรุมชี' },
    '阿勒泰': { jp: 'アルタイ', th: 'อัลไต' },
    '禾木': { jp: '禾木（ホム）', th: 'เหอมู่' },
    '喀納斯': { jp: 'カナス', th: 'คานาสือ' },
    '布爾津': { jp: 'ブルジン', th: 'ปู้เอ่อร์จิน' },
    '烏爾禾': { jp: 'ウルホ', th: 'อูเอ่อร์เหอ' },
    '克拉瑪依': { jp: 'カラマイ', th: 'คาราไม' },
    '奎屯': { jp: '奎屯（クイトゥン）', th: 'ขุยถุน' },
    '賽里木湖': { jp: 'サイラム湖', th: 'ทะเลสาบไซหลี่มู่' },
    '伊寧': { jp: '伊寧（イーニン）', th: 'อี้หนิง' },
    '其他': { jp: 'その他', th: 'อื่นๆ' }
  };

  // Localized domain labels for smart 🔗 links
  const DOMAIN_LABELS = {
    zh: {
      'wingontravel.com': '永安旅遊',
      'ctrip.com': '攜程攻略',
      'trip.com': 'Trip.com',
      'sina.cn': '新浪攻略',
      'sohu.com': '搜狐旅遊',
      '163.com': '網易攻略',
      'xuenarui.com': '雪納瑞雪場資料',
      '15386.cn': '旅荐網攻略',
      'citszggl.com': '中國國旅',
      'trip.redfluent.net': '新疆包車攻略',
      'weh.gov.cn': '烏爾禾區政府公告',
      'maplogs.com': 'Maplogs 日照表',
      'time.now': 'Time.now 日照',
      'commons.wikimedia.org': 'Wikimedia 原圖',
      'pixabay.com': 'Pixabay 實景圖',
      'pages.grok.bot': '蛋蛋 Grok 手帳頁',
      'cursor.com': '蛋蛋原版手帳頁',
      'chinanews.com': '中新網',
      'cctv.com': '央視網',
      'gov.cn': '官方公告'
    },
    jp: {
      'wingontravel.com': '永安旅行',
      'ctrip.com': 'Ctrip ガイド',
      'trip.com': 'Trip.com',
      'sina.cn': 'Sina 旅記事',
      'sohu.com': 'Sohu 旅情報',
      '163.com': 'NetEase 旅記事',
      'xuenarui.com': 'スキー場情報',
      '15386.cn': 'グルメガイド',
      'citszggl.com': '中国国旅',
      'trip.redfluent.net': '新疆チャーター情報',
      'weh.gov.cn': 'ウルホ区公式発表',
      'maplogs.com': 'Maplogs 日照表',
      'time.now': 'Time.now 日の出表',
      'commons.wikimedia.org': 'Wikimedia 写真',
      'pixabay.com': 'Pixabay 写真',
      'pages.grok.bot': 'Grok 原版ページ',
      'cursor.com': '原版手帳ページ',
      'chinanews.com': '中新網',
      'cctv.com': 'CCTV',
      'gov.cn': '公式発表'
    },
    th: {
      'wingontravel.com': 'ข้อมูลจาก Wing On Travel',
      'ctrip.com': 'รีวิวจาก Ctrip',
      'trip.com': 'ดูข้อมูลใน Trip.com',
      'sina.cn': 'บทความเที่ยว Sina',
      'sohu.com': 'ข้อมูลเที่ยว Sohu',
      '163.com': 'รีวิวเส้นทาง NetEase',
      'xuenarui.com': 'ข้อมูลลานสกี Xuenarui',
      '15386.cn': 'ลายแทงร้านอร่อย',
      'citszggl.com': 'ข้อมูลการท่องเที่ยว CITS',
      'trip.redfluent.net': 'ข้อมูลเหมารถซินเจียง',
      'weh.gov.cn': 'ประกาศทางการอูเอ่อร์เหอ',
      'maplogs.com': 'ตารางพระอาทิตย์ขึ้น-ตก',
      'time.now': 'เวลาพระอาทิตย์ขึ้น-ตก',
      'commons.wikimedia.org': 'ภาพต้นฉบับ Wikimedia',
      'pixabay.com': 'ภาพบรรยากาศ Pixabay',
      'pages.grok.bot': 'หน้าต้นฉบับ Grok',
      'cursor.com': 'สมุดบันทึกต้นฉบับ',
      'chinanews.com': 'ข่าว China News',
      'cctv.com': 'ข่าว CCTV',
      'gov.cn': 'ประกาศทางการ'
    }
  };

  // Idiomatic Thai & Japanese Daily Story Companion Digests (Day 1-9)
  // Lets Thai & Japanese readers enjoy every day's complete highlights effortlessly
  // while preserving DanDan's original Cantonese diary intact underneath.
  const DAY_DIGESTS = {
    1: {
      th: {
        badge: 'สรุปทริป Day 1 · อุรุมชี',
        route: 'อุรุมชี · พักย่านแกรนด์บาซาร์ (เอ้อร์เต้าเฉียว)',
        summary: 'แลนดิ้งไฟลต์ดึกแล้วพักเอาแรงจนสาย ก่อนออกมาเหยียบหิมะแรกกลางอุณหภูมิติดลบ ช่วงเที่ยงแวะชมประวัติศาสตร์เส้นทางสายไหมที่พิพิธภัณฑ์ซินเจียง ต่อด้วยข้าวหมกแกะร้านดังเจ้าเก่า แล้วเดินเล่นถ่ายรูปกับหอคอยอิฐสีทองที่แกรนด์บาซาร์ ปิดท้ายเย็นนี้ด้วยซาลาเปาอบกรอบร้อนๆ หอมกรุ่น',
        highlights: 'พิพิธภัณฑ์ซินเจียง · แกรนด์บาซาร์นานาชาติ',
        food: 'ข้าวหมกขาแกะ Kaidirui · ซาลาเปาอบร้อนๆ',
        tip: 'อุณหภูมิติดลบแบตมือถือลดฮวบเร็วมาก พกพาวเวอร์แบงก์และเก็บมือถือไว้ในกระเป๋าเสื้อด้านใน'
      },
      jp: {
        badge: 'Day 1 ハイライト · ウルムチ',
        route: 'ウルムチ到着日（二道橋・大バザール周辺泊）',
        summary: '深夜便で到着してゆっくり休んだあと、氷点下の雪道へ初一歩。新疆博物館でシルクロードの歴史に触れ、名店の羊ポロでお腹を満たして、夕暮れの国際大バザールで焼きたてサムサを満喫した旅の始まり。',
        highlights: '新疆ウイグル自治区博物館・国際大バザール',
        food: '開帝鋭の羊ポロ・焼きたてサムサ',
        tip: '氷点下ではスマホの電池が一気に減るので、内ポケット保温と予備バッテリー必須。'
      }
    },
    2: {
      th: {
        badge: 'สรุปทริป Day 2 · อัลไต',
        route: 'บินเช้า อุรุมชี → อัลไต · ลานสกีเจียงจวินซาน',
        summary: 'บินตรงสู่เมืองหิมะอัลไตตั้งแต่เช้า พักเดินเล่นย่านกระท่อมไม้แล้วขึ้นกระเช้าชมวิวพระอาทิตย์ตกสีชมพูทองบนยอดเขาลานสกีเจียงจวินซาน ช่วงค่ำแวะกินเนื้อย่างเสียบไม้ร้อนๆ ท่ามกลางบรรยากาศเทศกาลโคมไฟกลางหิมะ',
        highlights: 'กระเช้าชมอาทิตย์ตกเจียงจวินซาน · เมืองหิมะอัลไต',
        food: 'เนื้อแกะย่างเสียบไม้ · อาหารพื้นเมืองซินเจียง',
        tip: 'ยอดเขาลานสกีลมแรงมาก ต้องเตรียมหมวกไหมพรม ถุงมือกันลม และแผ่นแปะร้อนติดรองเท้า'
      },
      jp: {
        badge: 'Day 2 ハイライト · アルタイ',
        route: 'ウルムチ → アルタイ（将軍山スキー場＆元宵節）',
        summary: '早朝便で雪都アルタイへ。素朴な雪の村を歩き、夕方は将軍山スキー場のゴンドラからピンク色の夕焼けと街の全景を堪能。夜は焼き串で体を温めた1日。',
        highlights: '将軍山ゴンドラ夕景・アルタイの雪村',
        food: '熱々の羊肉串・地元グルメ',
        tip: '山頂は体感温度が一気に下がるため、防風ネックウォーマーと靴用カイロが活躍。'
      }
    },
    3: {
      th: {
        badge: 'สรุปทริป Day 3 · ถนนอาเหอ → หมู่บ้านเหอมู่',
        route: 'อัลไต → ถนนหิมะอาเหอ (209 กม.) → หมู่บ้านเก่าเหอมู่',
        summary: 'เติมพลังมื้อเช้าด้วยชานมเค็มคาซัคกับแป้งทอดบาวเออร์ซัคร้อนๆ ก่อนนั่งรถโฟร์วีลลัดเลาะถนนอาเหอท่ามกลางป่าสนหิมะขาวโพลน เข้าสู่หมู่บ้านไม้เหอมู่ เดินข้ามสะพานไม้ชมแสงเย็นสีส้มทองและควันไฟจากปล่องหลังคา',
        highlights: 'ถนนสายหิมะอาเหอ · สะพานไม้เหอมู่ · แสงเย็นหมู่บ้านไม้',
        food: 'ชานมเค็ม & บาวเออร์ซัค · มื้อเย็นร้านเถาหยวน',
        tip: 'หน้าหนาวถนนอาเหอเปิดให้รถวิ่งเป็นรอบเวลา (10:00–14:00) และไม่มีปั๊มตลอดทาง ต้องเช็กประกาศล่วงหน้า'
      },
      jp: {
        badge: 'Day 3 ハイライト · 阿禾公路→禾木',
        route: 'アルタイ → 阿禾公路（209km）→ 禾木老村',
        summary: '朝は塩ミルクティーと揚げパンで温まり、四駆で銀世界の阿禾公路を駆け抜けて禾木へ。夕暮れの木橋と雪を被った丸太小屋の絶景に息を呑み、夜は地元料理でほっと一息。',
        highlights: '阿禾公路の雪林・禾木木橋・丸太小屋の夕景',
        food: 'カザフ塩ミルクティー＆バウルサク・桃源風味餐廳',
        tip: '冬季の阿禾公路は通行時間制限あり＆無給油区間。必ず当日朝の開通情報を確認。'
      }
    },
    4: {
      th: {
        badge: 'สรุปทริป Day 4 · เล่นสกีเหอมู่',
        route: 'หมู่บ้านเก่าเหอมู่ ↔ ลานสกีจี๋เค่อปู้หลิน (Jikepulin)',
        summary: 'ตื่นเช้าชมหมอกหิมะหน้ากระท่อมไม้ แล้วออกไปลุยลานสกีหิมะแป้งฟูระดับเอเชียที่จี๋เค่อปู้หลิน ช่วงบ่ายกลับมาพักอุ่นๆ จิบชานมร้อนในกระท่อมไม้พื้นอุ่น ปิดท้ายด้วยหม้อไฟร้อนจัดคลายหนาวติดลบยี่สิบองศา',
        highlights: 'ลานสกีหิมะแป้ง Jikepulin · กระท่อมไม้พื้นอุ่นเหอมู่',
        food: 'ชานมเค็มร้อนๆ · หม้อไฟดินเผาร้อนจัด',
        tip: 'ลานสกีอุณหภูมิอาจต่ำกว่า -20°C ห้ามถอดถุงมือนานเกิน 1 นาที ระวังนิ้วชาจากความเย็น'
      },
      jp: {
        badge: 'Day 4 ハイライト · 禾木スノーデイ',
        route: '禾木老村 ↔ ジクプリン国際スキー場',
        summary: '朝霧に包まれた禾木から、極上パウダースノーのジクプリンへ。午後は床暖房の効いたログハウスで鏡越しスナップ＆温かいミルクティーでくつろぎ、夜は熱々土鍋で締めくくり。',
        highlights: 'ジクプリン・パウダースノー・禾木の丸太小屋ステイ',
        food: 'ホット塩ミルクティー・熱々土鍋料理',
        tip: 'マイナス20度前後では素手の撮影は短時間に留め、インナー手袋を重ねるのが安心。'
      }
    },
    5: {
      th: {
        badge: 'สรุปทริป Day 5 · ทะเลสาบคานาสือ',
        route: 'เหอมู่ → เจียเติงอวี้ → หมู่บ้านเก่าคานาสือ',
        summary: 'เหมารถโฟร์วีลยางหิมะจากเหอมู่เข้าสู่คานาสือ แวะชมทะเลสาบน้ำแข็งสีน้ำเงินเข้มตัดแนวสนขาว มื้อเที่ยงจัดบะหมี่ผัดเนื้อแกะเส้นเหนียวนุ่มที่ร้านจ้านน่า ช่วงบ่ายเดินสะพานไม้ชมน้ำค้างแข็งที่อ่าวพระจันทร์และจิบชานมบ่ายในบ้านไม้',
        highlights: 'ทะเลสาบน้ำแข็งคานาสือ · สะพานไม้อ่าวพระจันทร์ · หมู่บ้านเก่า',
        food: 'บะหมี่ผัดเนื้อแกะร้านจ้านน่า · หม้อเนื้อแกะตุ๋นร้อนๆ',
        tip: 'หน้าหนาวไม่มีรถบัสอุทยาน ต้องใช้รถโฟร์วีลยางหิมะเท่านั้น และควรเข้าอุทยานก่อน 15:00 น.'
      },
      jp: {
        badge: 'Day 5 ハイライト · カナス氷湖',
        route: '禾木 → 賈登峪 → カナス老村',
        summary: '雪林を抜けて氷結のカナス湖へ。賛納餐廳の手打ちラグメンで温まり、午後は霧氷きらめく月亮湾の木道散策とログハウスのティータイム。夜は羊肉鍋で芯からぽかぽかに。',
        highlights: '氷結カナス湖・月亮湾の霧氷木道・カナス老村',
        food: '賛納餐廳の過油肉拌麺・悠然山荘の羊肉鍋',
        tip: '冬季は園内シャトル運休のため四駆＋スタッドレス必須。15時以降の入山は避けて安全優先。'
      }
    },
    6: {
      th: {
        badge: 'สรุปทริป Day 6 · คานาสือ → ปู้เอ่อร์จิน',
        route: 'คานาสือ → ถนน S232 → เมืองปู้เอ่อร์จิน',
        summary: 'บอกลาคานาสือท่ามกลางแสงสีฟ้าก่อนพระอาทิตย์ขึ้น ขับลงเขาผ่านทุ่งหิมะกว้างใหญ่สู่เมืองปู้เอ่อร์จิน เดินเล่นริมแม่น้ำเออร์ติชที่ท่าเรือเก่าสไตล์จีน-รัสเซีย แล้วชิมเมนูเด็ดปลาน้ำเย็นตุ๋นซีอิ๊วร้อนๆ ปิดฉากโซนเหนืออย่างอบอุ่น',
        highlights: 'แสงเช้าสีน้ำเงินคานาสือ · ท่าเรือเก่าจีน-รัสเซีย ปู้เอ่อร์จิน',
        food: 'ปลาน้ำเย็นตุ๋นซีอิ๊วและนึ่งสด ปู้เอ่อร์จิน',
        tip: 'ตลาดกลางคืนริมน้ำและหาดห้าสีปิดบริการช่วงหน้าหนาว วางแผนเดินท่าเรือเก่าและกินปลาน้ำเย็นในเมืองแทนจะลงตัวกว่า'
      },
      jp: {
        badge: 'Day 6 ハイライト · カナス→ブルジン',
        route: 'カナス老村 → S232雪原道路 → ブルジン県城',
        summary: '日の出前のブルーアワーにカナス湖へお別れし、雪原のS232号線を南下してブルジンへ。中露オールドワーフをゆっくり散策し、名物の冷水魚料理で北疆編を締めくくった1日。',
        highlights: 'カナス朝のブルーアワー・ブルジン中露老碼頭',
        food: 'ブルジン名物の冷水魚（清蒸・紅焼）',
        tip: '冬のブルジンは河堤夜市と五彩灘が季節休業。市内の老舗魚料理と老碼頭散策に絞るのが正解。'
      }
    },
    7: {
      th: {
        badge: 'สรุปทริป Day 7 · เมืองปีศาจ → ขุยถุน',
        route: 'ปู้เอ่อร์จิน → เมืองปีศาจอูเอ่อร์เหอ → ขุยถุน',
        summary: 'มุ่งหน้าลงใต้สู่ดินแดนหินสลักลม "เมืองปีศาจอูเอ่อร์เหอ" ชมแท่งดินสีทองตัดหิมะขาวใต้แสงอาทิตย์ตกยามเย็น จากนั้นเดินทางต่อไปค้างคืนที่เมืองขุยถุน พร้อมจัดเมนูซิกเนเจอร์ไก่จานใหญ่ซาหวัน (ต้าผานจี) ร้อนๆ เครื่องเทศหอมฟุ้ง',
        highlights: 'ภูมิประเทศหินสลักลมเมืองปีศาจยามอาทิตย์ตก',
        food: 'ไก่จานใหญ่ซาหวัน ร้านสวีจี้ เมืองขุยถุน',
        tip: 'เมืองปีศาจลมแรงมากและหนาวบาดผิว เตรียมผ้าพันคอปิดหน้าและอย่าเดินออกนอกเส้นทางรถอุทยาน'
      },
      jp: {
        badge: 'Day 7 ハイライト · 魔鬼城→奎屯',
        route: 'ブルジン → ウルホ世界魔鬼城 → 奎屯',
        summary: '雪原から一変、荒涼としたヤルダン地形の魔鬼城へ。夕陽に染まる奇岩を巡ったあと、奎屯へ移動して本場の沙湾大盤鶏（ダーパンジー）を囲んだ移動日。',
        highlights: 'ウルホ世界魔鬼城の夕暮れヤルダン地形',
        food: '徐記の沙湾大盤鶏（奎屯実店）',
        tip: '魔鬼城は強風で体感温度が急落するため、顔まで覆えるマフラーと防風アウターが必須。'
      }
    },
    8: {
      th: {
        badge: 'สรุปทริป Day 8 · น้ำแข็งสีฟ้าทะเลสาบไซหลี่มู่',
        route: 'ขุยถุน → ทะเลสาบไซหลี่มู่ (พักหน้าอุทยาน)',
        summary: 'ไฮไลต์สุดอลังการของทริป! ทะเลสาบไซหลี่มู่ในฤดูหนาวที่ผิวน้ำกลายเป็นแผ่นน้ำแข็งสีฟ้าใสราวกระจกและสันน้ำแข็งผลักตัวริมฝั่ง แวะอิ่มอร่อยกับปลาไวท์ฟิช (เกาไป๋กุย) นึ่งสดของดีประจำทะเลสาบ ก่อนพักผ่อนที่โรงแรมหน้าอุทยาน',
        highlights: 'น้ำแข็งสีฟ้าใส & สันน้ำแข็งทะเลสาบไซหลี่มู่',
        food: 'ปลาไวท์ฟิชนึ่งสดทะเลสาบไซหลี่มู่',
        tip: 'ห้ามเดินออกไปไกลบนผิวน้ำแข็งที่ยังไม่ปลอดภัย ให้ถ่ายรูปเฉพาะโซนริมฝั่งที่เจ้าหน้าที่อนุญาต และสวมแว่นกันแดดกันหิมะสะท้อนตา'
      },
      jp: {
        badge: 'Day 8 ハイライト · サイラム湖ブルーアイス',
        route: '奎屯 → サイラム湖（景区ゲート周辺泊）',
        summary: '旅のハイライト、冬のサイラム湖！透き通るブルーアイスと氷推（アイスプッシュ）の絶景に大感動。名物の高白鮭を味わって、湖畔のホテルで余韻に浸った1日。',
        highlights: 'サイラム湖のブルーアイス＆氷推（アイスプッシュ）',
        food: 'サイラム湖名物・高白鮭（ホワイトフィッシュ）',
        tip: '氷上の立入禁止エリアには絶対に入らず、岸辺の安全エリアで撮影を。雪目対策のサングラスも有効。'
      }
    },
    9: {
      th: {
        badge: 'สรุปทริป Day 9 · สะพาน กั่วจื่อโกว → อี้หนิง',
        route: 'ทะเลสาบไซหลี่มู่ → สะพานกั่วจื่อโกว → อี้หนิง',
        summary: 'ขับรถลอดอุโมงค์ผ่านหุบเขาชมความยิ่งใหญ่ของสะพานแขวนกั่วจื่อโกวกลางขุนเขา ก่อนเข้าสู่เมืองอี้หนิง มื้อเที่ยงจัดไก่ฉีกพริกเสฉวนหอมชา (เจียวหมาจี) เจ้าดัง ต่อด้วยเดินเล่นย่านบ้านหน้าต่างสีฟ้าคาซานฉี และถนนหกดาว (ลิ่วซิงเจีย) ยามค่ำ',
        highlights: 'จุดชมวิวสะพานกั่วจื่อโกว · ย่านบ้านสีฟ้าคาซานฉี · ถนนลิ่วซิงเจีย',
        food: 'ไก่เจียวหมาจีเจ้าดัง · เส้นใหญ่ผีไต้เมี่ยน',
        tip: 'ห้ามจอดรถบนสะพานกั่วจื่อโกวเด็ดขาด ให้จอดที่จุดชมวิวที่กำหนดเท่านั้น ลมบนจุดชมวิวแรงมาก'
      },
      jp: {
        badge: 'Day 9 ハイライト · 果子溝大橋→伊寧',
        route: 'サイラム湖 → 果子溝大橋 → 伊寧（六星街）',
        summary: '雪の峡谷を跨ぐ圧巻の果子溝大橋を眺めながら伊寧へ。名物の椒麻鶏（しびれ鶏）と幅広麺でお腹を満たし、カザンチの青い窓枠と夜の六星街を歩いたイリの1日。',
        highlights: '果子溝大橋展望台・カザンチ青い窓・六星街',
        food: '老太太の秘伝椒麻鶏＆幅広麺',
        tip: '大橋上は駐停車厳禁。必ず展望エリアを利用し、強風対策をして短時間で撮影しよう。'
      }
    },
    10: {
      th: {
        badge: 'สรุปทริป Day 10 · บึงหงส์อิงถ่ามู่ → ริมแม่น้ำอี้หลี',
        route: 'บึงหงส์อิงถ่ามู่ → คาซานฉี → ถนนฮั่นเหรินเจีย → แม่น้ำอี้หลี',
        summary: 'ตื่นเช้าฝ่าอากาศหนาวไปชมเกล็ดน้ำแข็งและหงส์ขาวที่บึงหงส์อิงถ่ามู่ แวะกินซาลาเปาทอดน้ำเจ้าดังต่อด้วยของว่างที่ฮั่นเหรินเจีย ปิดท้ายด้วยแสงสุดท้ายสีส้มริมแม่น้ำอี้หลีและเนื้อแกะย่างร้อนๆ',
        highlights: 'บึงหงส์อิงถ่ามู่ · ถนนฮั่นเหรินเจีย · พระอาทิตย์ตกริมแม่น้ำอี้หลี',
        food: 'ซาลาเปาทอดน้ำไอ้ซานเจียง · เนื้อแกะย่างกู้เซียงเจ้าเก่า',
        tip: 'ต้องไปบึงหงส์ช่วงเช้าตรู่ก่อนแดดออกเกล็ดน้ำแข็งจะละลาย และร้านซาลาเปาปิดบ่ายสามครึ่ง'
      },
      jp: {
        badge: 'Day 10 ハイライト · 白鳥の泉→伊犁河畔',
        route: '英塔木・白鳥の泉 → 喀賛其 → 漢人街 → 伊犁河畔',
        summary: '朝霧に包まれる白鳥の泉で霧氷を眺めたあと、熱々の焼き包子や漢人街グルメを満喫。20:20の伊犁河の夕日と炭火ラム串で締めくくった伊寧2日目。',
        highlights: '英塔木・白鳥の泉の霧氷・漢人街美食城・伊犁河の夕日',
        food: '艾山江の水煎包子・老字号故郷烤肉のラム串',
        tip: '霧氷は早朝勝負。水煎包店は 15:30 閉店なのでランチは早めに。'
      }
    },
    11: {
      th: {
        badge: 'สรุปทริป Day 11 · อี้หนิง ✈ อุรุมชี',
        route: 'อี้หนิง → เที่ยวบิน CZ6822 → อุรุมชี',
        summary: 'บินแค่ชั่วโมงเดียวจากหุบเขาอี้หลีกลับเข้าเมืองใหญ่อุรุมชี แวะกินข้าวหมกแกะเจ้าดัง ขึ้นชมเจดีย์แดงสวนหงซานกลางหิมะ ปิดท้ายมื้อค่ำด้วยหม้อไฟแกะต้มน้ำแข็งอุ่นๆ',
        highlights: 'บินกลับอุรุมชี · สวนหงซาน & เจดีย์แดง · หม้อไฟแกะต้มน้ำแข็ง',
        food: 'ข้าวหมกแกะจินจี๋เฟิง · หม้อไฟแกะต้มน้ำแข็งตั๋วสือ',
        tip: 'บันไดสวนหงซานมีน้ำแข็งลื่นเดินช้าๆ และอย่าลืมจองตั๋วเทียนฉือล่วงหน้าสำหรับวันสุดท้าย'
      },
      jp: {
        badge: 'Day 11 ハイライト · 伊寧 ✈ ウルムチ',
        route: '伊寧 → CZ6822便 → ウルムチ',
        summary: '1時間のフライトでイリ渓谷からウルムチへ帰還。名物の羊肉ポロを味わい、雪化粧の紅山塔を散策して、夜は熱々の氷煮羊で温まった1日。',
        highlights: 'ウルムチ帰還・紅山公園＆紅山塔・奪食氷煮羊',
        food: '金吉豊の切りたて羊肉ポロ・奪食氷煮羊',
        tip: '紅山公園の階段は凍結注意。翌日の天山天池はオンライン実名予約が必須。'
      }
    },
    12: {
      th: {
        badge: 'สรุปทริป Day 12 · เทียนซานเทียนฉือ → กลับกรุงเทพฯ (ตอนจบ)',
        route: 'เทียนซานเทียนฉือ → ฟู่คัง → อุรุมชี → กว่างโจว → กรุงเทพฯ',
        summary: 'ปิดฉากลูปหิมะซินเจียงเหนือ 12 วันอย่างสวยงาม ชมทะเลสาบเทียนซานเทียนฉือยามเช้า แวะกินบะหมี่ดึงมือร้อนๆ ที่ฟู่คัง ก่อนขึ้นเครื่องต่อกว่างโจวกลับบ้านกรุงเทพฯ',
        highlights: 'ทะเลสาบเทียนซานเทียนฉือ · บะหมี่ดึงมือฟู่คัง · ปิดฉากทริป 12 วัน',
        food: 'ซาลาเปาอบไคซา · บะหมี่ดึงมือผ้างหม่าฉี',
        tip: 'เทียนซานเทียนฉือไม่ขายตั๋วหน้างาน ต้องจองออนไลน์ล่วงหน้า 1–7 วัน และเผื่อเวลาต่อเครื่องที่กว่างโจว'
      },
      jp: {
        badge: 'Day 12 ハイライト · 天山天池→バンコク帰国（最終回）',
        route: '天山天池 → 阜康 → ウルムチ → 広州 → バンコク',
        summary: '12日間の北新疆スノー周遊フィナーレ！朝に天山天池を訪れ、阜康で手打ちラグマンを味わって、広州経由でバンコクへ無事帰還した思い出の最終日。',
        highlights: '天山天池・手打ちラグマン・12日間完走フィナーレ',
        food: '凱撒烤包子・胖馬騏拌麺館のラグマン',
        tip: '天山天池は現地販売なし。1–7日前の実名予約と広州乗継の時間確保を忘れずに。'
      }
    }
  };

  const WEEKDAY_LABELS = {
    '一': { jp: '月', th: 'จ.' },
    '二': { jp: '火', th: 'อ.' },
    '三': { jp: '水', th: 'พ.' },
    '四': { jp: '木', th: 'พฤ.' },
    '五': { jp: '金', th: 'ศ.' },
    '六': { jp: '土', th: 'ส.' },
    '日': { jp: '日', th: 'อา.' }
  };

  const ROADMAP_I18N = {
    1: {
      th: { route: 'กรุงเทพฯ (BKK) → ลั่วหยาง → อุรุมชี (URC)', stay: 'โรงแรมรับชาวต่างชาติ ย่านเอ้อร์ต้าวเฉียว / แกรนด์บาซาร์ อุรุมชี' },
      jp: { route: 'バンコク (BKK) → 洛陽 → ウルムチ (URC)', stay: 'ウルムチ二道橋・国際大バザール周辺の外国人対応ホテル' }
    },
    2: {
      th: { route: 'อุรุมชี → เที่ยวบิน CZ6841 → อัลไต เมืองหิมะ (เทศกาลโคมไฟ)', stay: 'โรงแรมรับชาวต่างชาติ ใกล้ภูเขาเจียงจวินซาน อัลไต' },
      jp: { route: 'ウルムチ → CZ6841便 → 雪都アルタイ（元宵節）', stay: 'アルタイ市内・将軍山／五百里風情街周辺の外国人対応ホテル' }
    },
    3: {
      th: { route: 'อัลไต → ถนนหิมะอาเหอ (209.45 กม.) → หมู่บ้านเก่าเหอมู่', stay: 'กระท่อมไม้พื้นอุ่น หมู่บ้านเก่าเหอมู่ (ราว ¥600–900)' },
      jp: { route: 'アルタイ → 阿禾公路 (209.45km) → 禾木老村', stay: '禾木老村の床暖房付き丸太小屋民宿（目安 ¥600–900）' }
    },
    4: {
      th: { route: 'หมู่บ้านเก่าเหอมู่ ↔ ลานสกีจี๋เค่อปู้หลิน (Jikepulin)', stay: 'กระท่อมไม้พื้นอุ่น หมู่บ้านเก่าเหอมู่ (พักคืนที่ 2)' },
      jp: { route: '禾木老村 ↔ ジクプリン国際スキーリゾート', stay: '禾木老村の床暖房付き丸太小屋民宿（連泊2日目）' }
    },
    5: {
      th: { route: 'เหอมู่ → เจียเติงอวี้ → ทะเลสาบน้ำแข็งคานาสือ & สามอ่าว', stay: 'กระท่อมไม้พื้นอุ่น หมู่บ้านคานาสือ' },
      jp: { route: '禾木 → 賈登峪 → 氷結カナス湖＆三湾', stay: 'カナス村の床暖房付き丸太小屋民宿' }
    },
    6: {
      th: { route: 'อำลาแสงเช้าคานาสือ → ถนน S232 → เมืองปู้เอ่อร์จิน', stay: 'โรงแรมรับชาวต่างชาติ ตัวเมืองปู้เอ่อร์จิน' },
      jp: { route: 'カナス朝焼けのお別れ → S232号線 → ブルジン県城', stay: 'ブルジン県城の外国人対応ホテル' }
    },
    7: {
      th: { route: 'ปู้เอ่อร์จิน → เมืองปีศาจอูเอ่อร์เหอ → เมืองขุยถุน', stay: 'Kuitun Jinling International Hotel (โรงแรม 5 ดาวเปิดใหม่ 2025, เริ่ม HK$276)' },
      jp: { route: 'ブルジン → ウルホ世界魔鬼城 → 奎屯市', stay: '奎屯金陵国際ホテル（2025年新装・外国人対応5つ星、HK$276〜）' }
    },
    8: {
      th: { route: 'ขุยถุน → ทางด่วน G30 → น้ำแข็งสีฟ้าทะเลสาบไซหลี่มู่', stay: 'JI Hotel สาขาหน้าอุทยานทะเลสาบไซหลี่มู่ (เปิดใหม่ 2026 พื้นอุ่นทั้งหลัง)' },
      jp: { route: '奎屯 → G30連霍高速 → サイラム湖の青い氷', stay: '全季ホテル 博楽サイラム湖景区店（2026年開業・全室床暖房）' }
    },
    9: {
      th: { route: 'ทะเลสาบไซหลี่มู่ → สะพาน กั่วจื่อโกว → ถนนลิ่วซิงเจีย & คาซานฉี อี้หนิง', stay: 'IntercityHotel อี้หนิง ลิ่วซิงเจีย (เปิดใหม่ 2026, เริ่ม HK$294 · 9.6/10)' },
      jp: { route: 'サイラム湖 → 果子溝大橋 → 伊寧・六星街＆カザンチ', stay: '伊寧六星街環球港インターシティホテル（2026年開業・HK$294〜・評価9.6）' }
    },
    10: {
      th: { route: 'แผน B: อี้หนิง → บึงหงส์อิงถ่ามู่ ชมหมอกน้ำค้างแข็งฤดูหนาว', stay: 'โรงแรมรับชาวต่างชาติ ตัวเมืองอี้หนิง (รออัปเดตบันทึกจริง)' },
      jp: { route: 'Plan B予定：伊寧 → 英塔木・白鳥の泉（霧氷鑑賞）', stay: '伊寧市内の外国人対応ホテル（原稿到着後に反映）' }
    },
    11: {
      th: { route: 'แผน B: อี้หนิง → รถไฟความเร็วสูง / บินในประเทศกลับอุรุมชี', stay: 'โรงแรมรับชาวต่างชาติ ตัวเมืองอุรุมชี (รออัปเดตบันทึกจริง)' },
      jp: { route: 'Plan B予定：伊寧 → 高速鉄道／国内線でウルムチへ戻る', stay: 'ウルムチ市内の外国人対応ホテル（原稿到着後に反映）' }
    },
    12: {
      th: { route: 'แผน B: ปิดทริปทะเลสาบเทียนฉือ → บินจากอุรุมชี (URC) กลับกรุงเทพฯ (BKK)', stay: 'บินกลับถึงบ้านอุ่นๆ ที่กรุงเทพฯ (เตรียมเปิดบันทึกชีวิตประจำวัน)' },
      jp: { route: 'Plan B予定：天山天池フィナーレ → ウルムチ (URC) からバンコク (BKK) へ帰国', stay: 'バンコクの自宅へ帰着（バンコク日常編へ続く）' }
    }
  };

  window.DANDAN_I18N = {
    UI,
    DAY_SHORT_LABELS,
    CITY_LABELS,
    DOMAIN_LABELS,
    DAY_DIGESTS,
    WEEKDAY_LABELS,
    ROADMAP_I18N
  };
})();
