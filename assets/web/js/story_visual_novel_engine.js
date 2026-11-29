// Visual Novel Story Engine & Future Card Buddyfight Multiverse Campaign Map
(function () {
  const VN_STORAGE_KEY = "lucifer_vn_story_save";

  // Visual Novel Story Data: Eyeshield 21 vs One Piece brawl, resolved by Fairy Tail!
  const STORY_CHAPTERS = [
    {
      id: "ch2_inazuma_vs_mha",
      title_tr: "Level 2: Altın Taç Kupası & Hawaii Tatili İçin Büyük Maç!",
      title_en: "Level 2: Grand Match for the Golden Crown & Hawaii Vacation!",
      bg: "linear-gradient(135deg, #09090b, #1e1b4b)",
      steps: [
        {
          speaker: "Sunucu & Spiker",
          side: "center",
          avatar: "🏆",
          role: "Büyük Turnuva Arenası",
          sound: "fanfare",
          text: "DİKKAT DİKKAT! LEVEL 2 BÜYÜK DERBİSİ BAŞLIYOR! Bu maçın kazananı ışıltılı ALTIN TAÇ KUPASI'nı kaldıracak ve tam 4 GÜN TÜM MASRAFLAR DAHİL HAWAII TATİLİ kazanacak!",
          mood: "hyped",
          theme: "#facc15"
        },
        {
          speaker: "Katsuki Bakugo",
          side: "left",
          avatar: "💥",
          role: "1-A Sınıfı Patlama Lordu (Aşırı Enerjik!)",
          sound: "charge",
          text: "HAH?! HAWAII TATİLİ Mİ?! O ALTIN TAÇ BENİM KAFAMA GEÇECEK! ÖNÜME ÇIKAN TÜM O KARANLIK FUTBOLCU ÇAKMALARINI PARÇA PİNÇİK EDECEĞİM! SHINEEEEE! DEKU, AYAĞIMA DOLANMA SENİ DE HAVAYA UÇURURUM!",
          mood: "explosive",
          theme: "#ef4444"
        },
        {
          speaker: "Izuku Midoriya (Deku)",
          side: "left",
          avatar: "🥦",
          role: "One For All Varisi",
          sound: "shield",
          text: "Kacchan lütfen sakin ol, ellerinden kıvılcımlar saçılıyor! Bu rakipler sıradan değil... Aliea meteoritinin karanlık gücüyle yozlaşmış Dark Emperors takımı! Birlikte taktiksel oynamalıyız!",
          mood: "serious",
          theme: "#10b981"
        },
        {
          speaker: "Kazemaru Ichirouta (Dark Emperors Kaptanı)",
          side: "right",
          avatar: "⚽",
          role: "Karanlık Takım Kaptanı",
          sound: "dark_aura",
          text: "Kahramanlarmış... Ne büyük bir yanılgı! Aliea taşının bize bahşettiği bu sınırsız karanlık hız karşısında sizin sözde adaletinize yer yok! O Altın Taç bizim gücümüzün simgesi olacak!",
          mood: "dark",
          theme: "#8b5cf6"
        },
        {
          speaker: "Shadow Cimmerian",
          side: "right",
          avatar: "🌪️",
          role: "Gölge Forvet",
          sound: "slash",
          text: "Dark Tornado ile tüm kahraman takımını sahaya gömeceğiz! Eğer kaybederseniz, o çok korktuğunuz Villain Loncası (Shigaraki ve All For One) ile müttefik olup tüm dünyanızı fethedeceğiz!",
          mood: "menacing",
          theme: "#6b21a8"
        },
        {
          speaker: "Katsuki Bakugo",
          side: "left",
          avatar: "💣",
          role: "Patlama Lordu",
          sound: "howitzer",
          text: "NE DEDİN SEN KARA TOPÇU BOZUNTUSU?! BİZİ TEHDİT ETMEK NEYMİŞ GÖSTERECEĞİM! DESTE HAZIR! KARTLARINI ÇEK VE HOWITZER IMPACT İLE NASIL KÜL OLDUĞUNU İZLE!",
          mood: "rage",
          theme: "#ef4444"
        }
      ],
      duelEncounter: {
        aiName: "Inazuma Eleven Karanlık Takım (Dark Emperors)",
        aiFaction: "SPORTS_ANIME",
        aiHp: 130,
        playerFaction: "BUDDYFIGHT",
        rewardGold: 1000,
        rewardPacks: 5
      }
    },
    {
      id: "ch1_clash",
      title_tr: "Bölüm 1: Çarpışan İradeler — Şeytan Yarasası vs Hasır Şapka",
      title_en: "Chapter 1: Clashing Wills — Devil Bat vs Straw Hat",
      bg: "linear-gradient(135deg, #1e1b4b, #450a0a)",
      steps: [
        {
          speaker: "Sena Kobayakawa (Eyeshield 21)",
          side: "left",
          avatar: "⚡",
          role: "Deimon Devil Bats Hızlı Koşucusu (4.2 Saniye)",
          text: "H-Hey dikkat et! 4.2 saniyelik Hayalet Hızıyla son sürat koşuyordum, nereden çıktınız siz?! Amerikan futbolu antrenmanımı bölüyorsunuz!",
          mood: "panicked",
          theme: "#3b82f6"
        },
        {
          speaker: "Monkey D. Luffy (Hasır Şapka)",
          side: "right",
          avatar: "🍖",
          role: "Geleceğin Korsanlar Kralı (Gomu Gomu)",
          text: "GOMU GOMU NOOO... Hooop! Ne dedin sen ufaklık?! Elindeki o oval şey de ne öyle, dev bir dinozor yumurtası mı yoksa lezzetli bir et mi?! Ver onu bana!",
          mood: "angry",
          theme: "#ef4444"
        },
        {
          speaker: "Yoichi Hiruma (Devil Bats Lideri)",
          side: "left",
          avatar: "😈",
          role: "Şeytani Taktikçi & Tüfek Ustası",
          text: "YA-HAAAA! Sena çekil oradan! Bu hasır şapkalı zibidi bizim kutsal şampiyona topumuza göz dikti ha?! Cehennem mermileriyle beynini delik deşik edeyim de aklı başına gelsin!",
          mood: "demon",
          theme: "#eab308"
        },
        {
          speaker: "Roronoa Zoro (Korsan Avcısı)",
          side: "right",
          avatar: "⚔️",
          role: "Üç Kılıç Ustası",
          text: "Kılıçlarım kınından fırlamak için sabırsızlanıyor! Silahını o velete doğrulttuğunu bir daha görürsem, seni üç parçaya bölerim kulaklı şeytan!",
          mood: "serious",
          theme: "#10b981"
        },
        {
          speaker: "Portgas D. Ace (Ateş Yumruğu)",
          side: "right",
          avatar: "🔥",
          role: "Beyazsakal 2. Tümen Komutanı",
          text: "Sakin olun çocuklar. Ama Luffy'ye dokunmaya kalkan olursa, alevlerim tüm stadyumu küle çevirir... HIKEN!",
          mood: "flame",
          theme: "#f97316"
        },
        {
          speaker: "Erza Scarlet (Fairy Tail Titania)",
          side: "center",
          avatar: "🛡️",
          role: "Fairy Tail'in En Güçlü Kadın Büyücüsü",
          text: "YETER ARTIK BU SAÇMALIK! KESİN SESİNİZİ! (Devasa kılıcını iki grubun arasına saplar!) Burada yumruklarla veya kaba kuvvetle birbirinizi ezmenize asla izin vermem!",
          mood: "authoritative",
          theme: "#dc2626"
        },
        {
          speaker: "Natsu Dragneel (Ateş Ejderi Katili)",
          side: "center",
          avatar: "🐉",
          role: "Ateş Ejderi Büyücüsü",
          text: "Ooo kavga mı var?! Kim daha güçlü bilmem ama kanım kaynamaya başladı! Erza durdurmasaydı hepinizin alevlerini yutardım! Ama madem mesele büyük...",
          mood: "excited",
          theme: "#f59e0b"
        },
        {
          speaker: "Lucy Heartfilia (Gök Ruhu Büyücüsü)",
          side: "center",
          avatar: "🔑",
          role: "Fairy Tail Büyücüsü",
          text: "Erza haklı! Şehir yerle bir olmadan önce bunu medeni bir şekilde halledin! Burası Kart Düelloları Arenası! Sözünüzü kartlarınızla söyleyin!",
          mood: "calm",
          theme: "#38bdf8"
        },
        {
          speaker: "Erza Scarlet (Fairy Tail)",
          side: "center",
          avatar: "⚔️",
          role: "Titania",
          text: "Karar verilmiştir! Eyeshield 21'in sürati, One Piece'in korsan kudreti ve Fairy Tail'in ejder büyüleri... Bu savaşı DÜELLO MATINDA bitireceksiniz! Destelerinizi çekin!",
          mood: "final",
          theme: "#dc2626"
        }
      ],
      duelEncounter: {
        aiName: "Hasır Şapka & Şeytan Yarasası İttifakı (Luffy & Sena)",
        aiFaction: "ONE_PIECE",
        aiHp: 120,
        rewardGold: 500,
        rewardPacks: 3
      }
    }
  ];

  // Future Card Buddyfight All Seasons Multiverse World Maps & Stage Nodes:
  // Season 1: Dragon World, Danger World, Magic World, Katana World
  // Season 2: 100 Demons & Hero World, Star Dragon World, Ancient World
  // Season 3 (Triple D): Darkness Dragon World, Dragon Ein/Zwei, Impact Monsters
  // Season 4 (X): Thunder Empire & Chaos (Lost World)
  // Season 5 (Ace): God Clock, Dragon World Dimension, Lost World Dimension
  const BUDDYFIGHT_SEASONS = [
    {
      id: "s1_origin",
      name_tr: "Sezon 1: Kadim Dünyaların Doğuşu (Dragon, Katana & Magic World)",
      name_en: "Season 1: Dawn of Buddyfight Worlds",
      bgGradient: "linear-gradient(135deg, #7f1d1d, #1e3a8a)",
      stages: [
        { id: "s1_node1", num: 1, name: "Aibo Akademisi Başlangıç Arenası", bossName: "Gao Mikado & Drum Bunker Dragon", world: "Dragon World", hp: 100, x: 15, y: 70, unlocked: true },
        { id: "s1_node2", num: 2, name: "Vahşi Tehlike Kanyonu", bossName: "Rouga Aragami & Armorknight Cerberus", world: "Danger World", hp: 105, x: 35, y: 40, unlocked: false },
        { id: "s1_node3", num: 3, name: "Ninja Gölge Tapınağı", bossName: "Zanya Kisaragi & Tsukikage", world: "Katana World", hp: 110, x: 60, y: 65, unlocked: false },
        { id: "s1_node4", num: 4, name: "Büyücüler Kalesi & Asmodai", bossName: "Tetsuya Kurodake & Demon Lord Asmodai", world: "Magic World", hp: 115, x: 85, y: 30, unlocked: false }
      ]
    },
    {
      id: "s2_hundred_demons",
      name_tr: "Sezon 2: Yüz İblis İstilası & Kahramanlar (Hero & Star Dragon World)",
      name_en: "Season 2: Hundred Demons & Star Dragon",
      bgGradient: "linear-gradient(135deg, #312e81, #065f46)",
      stages: [
        { id: "s2_node1", num: 5, name: "Süper Kahramanlar Şehri", bossName: "Captain Answer & Brave Hero", world: "Hero World", hp: 115, x: 15, y: 35, unlocked: false },
        { id: "s2_node2", num: 6, name: "Yıldız Ejderi Neo Kozmosu", bossName: "Tasuku Ryuenji & Jackknife Dragon", world: "Star Dragon World", hp: 120, x: 40, y: 70, unlocked: false },
        { id: "s2_node3", num: 7, name: "Yüz İblis Yıkım Tahtı", bossName: "Kyoya Gaen & Yamigedo", world: "Hundred Demons", hp: 130, x: 75, y: 45, unlocked: false }
      ]
    },
    {
      id: "s3_triple_d",
      name_tr: "Sezon 3: Triple D (Karanlık Ejderler & Barlbatzz)",
      name_en: "Season 3: Triple D & Impact Monsters",
      bgGradient: "linear-gradient(135deg, #18181b, #831843)",
      stages: [
        { id: "s3_node1", num: 8, name: "Karanlık Ejder Mezarlığı", bossName: "Gaito Kurouzu & Death Ruler Gallow", world: "Darkness Dragon World", hp: 125, x: 20, y: 60, unlocked: false },
        { id: "s3_node2", num: 9, name: "Devler Diyarı & Dragon Zwei", bossName: "J Genesis & Gemini Dragon", world: "Dragon Zwei", hp: 130, x: 50, y: 30, unlocked: false },
        { id: "s3_node3", num: 10, name: "Güneş Ejderi Nihai Çarpışması", bossName: "Bal Dragon & Barlbatzz Re:B", world: "Sun Dragon World", hp: 140, x: 80, y: 65, unlocked: false }
      ]
    },
    {
      id: "s4_thunder_chaos",
      name_tr: "Sezon 4: X — Yıldırım İmparatorluğu & Kaos (Thunder & Chaos)",
      name_en: "Season 4: Thunder Empire vs The Chaos",
      bgGradient: "linear-gradient(135deg, #78350f, #1e1b4b)",
      stages: [
        { id: "s4_node1", num: 11, name: "Gök Gürültüsü Zirvesi", bossName: "Awakened Thunder Batzz", world: "Thunder Empire", hp: 135, x: 25, y: 40, unlocked: false },
        { id: "s4_node2", num: 12, name: "Kara Kaos Fabrikası", bossName: "Wiseman & Chaos Gear God", world: "The Chaos", hp: 145, x: 55, y: 75, unlocked: false },
        { id: "s4_node3", num: 13, name: "Sonsuz Kaos Efendisi: Gear God Ver.100", bossName: "Chaos Sovereign Overlord", world: "The Chaos Infinite", hp: 160, x: 85, y: 40, unlocked: false }
      ]
    },
    {
      id: "s5_ace_lost_world",
      name_tr: "Sezon 5: ACE — Boyutsal Kıyamet & Kayıp Dünya (Lost World & God Clock)",
      name_en: "Season 5: Ace Dimension & Lost World",
      bgGradient: "linear-gradient(135deg, #09090b, #4c0519)",
      stages: [
        { id: "s5_node1", num: 14, name: "Tanrısal Zaman Saati", bossName: "Time Ruler Dragon & God Clock", world: "God Clock Dragon", hp: 150, x: 20, y: 55, unlocked: false },
        { id: "s5_node2", num: 15, name: "Boyut Yırtığı & Gargantua", bossName: "Yuga Mikado & Garga Dragon", world: "Dragon World Prime", hp: 160, x: 50, y: 25, unlocked: false },
        { id: "s5_node3", num: 16, name: "KAYIP DÜNYA (LOST WORLD) KARADELİK ARENASI", bossName: "Kei Jinguji & Vanity Zero Destroyer", world: "Lost World", hp: 200, x: 85, y: 60, unlocked: false }
      ]
    }
  ];

  function getSavedProgress() {
    try {
      const raw = localStorage.getItem(VN_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return {
      currentSeasonIdx: 0,
      unlockedStages: { "s1_node1": true },
      completedStages: {},
      novelRead: false
    };
  }

  function saveProgress(data) {
    try {
      localStorage.setItem(VN_STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  // Visual Novel Interactive Modal
  function startVisualNovel(onComplete) {
    const chapter = STORY_CHAPTERS[0];
    let stepIdx = 0;

    const modal = document.createElement("div");
    modal.id = "vn-story-modal";
    modal.style.cssText = `
      position: fixed; inset: 0; z-index: 100000;
      background: #09090b; display: flex; flex-direction: column;
      user-select: none; font-family: system-ui, -apple-system, sans-serif;
    `;

    function updateStep() {
      const step = chapter.steps[stepIdx];
      modal.innerHTML = `
        <div style="flex: 1; position: relative; background: ${chapter.bg}; display: flex; flex-direction: column; justify-content: flex-end; padding: 20px; overflow: hidden;">
          <!-- Top Bar -->
          <div style="position: absolute; top: 16px; left: 20px; right: 20px; display: flex; justify-content: space-between; align-items: center; z-index: 10;">
            <div style="background: rgba(0,0,0,0.7); backdrop-filter: blur(8px); padding: 8px 16px; border-radius: 9999px; border: 1px solid rgba(255,255,255,0.2); color: #facc15; font-weight: bold; font-size: 14px;">
              📖 ${chapter.title_tr}
            </div>
            <button id="vn-skip-btn" style="background: rgba(239, 68, 68, 0.85); color: #fff; border: 1px solid #fca5a5; padding: 8px 18px; border-radius: 9999px; font-weight: bold; cursor: pointer; transition: 0.2s;">
              HİKAYEYİ GEÇ & KART SAVAŞINA BAŞLA ⏩
            </button>
          </div>

          <!-- Character Avatars and Comic Speech Presentation -->
          <div style="display: flex; justify-content: ${step.side === 'left' ? 'flex-start' : (step.side === 'right' ? 'flex-end' : 'center')}; align-items: flex-end; margin-bottom: 24px; z-index: 5;">
            <div style="width: 110px; height: 110px; border-radius: 50%; background: radial-gradient(circle, ${step.theme}, #0f172a); border: 4px solid #facc15; display: flex; align-items: center; justify-content: center; font-size: 56px; box-shadow: 0 0 25px ${step.theme}; transform: scale(1.05); transition: 0.3s;">
              ${step.avatar}
            </div>
          </div>

          <!-- Dialog Text Box -->
          <div style="background: rgba(15, 23, 42, 0.95); backdrop-filter: blur(12px); border: 2px solid ${step.theme}; border-radius: 16px; padding: 22px; box-shadow: 0 10px 40px rgba(0,0,0,0.8); cursor: pointer;" id="vn-dialog-box">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <span style="color: ${step.theme}; font-weight: 900; font-size: 18px; text-transform: uppercase; letter-spacing: 0.5px;">
                ${step.speaker}
              </span>
              <span style="color: #94a3b8; font-size: 12px; font-style: italic;">
                ${step.role}
              </span>
            </div>
            <p style="color: #f8fafc; font-size: 17px; line-height: 1.6; margin: 0; min-height: 55px;">
              "${step.text}"
            </p>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 12px; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 8px;">
              <span style="color: #64748b; font-size: 12px;">Adım ${stepIdx + 1} / ${chapter.steps.length} • (Devam etmek için ekrana dokun)</span>
              <span style="color: #facc15; font-size: 14px; font-weight: bold; animation: pulse 1s infinite;">İlerle ▶</span>
            </div>
          </div>
        </div>
      `;

      modal.querySelector("#vn-skip-btn").onclick = finishNovel;
      modal.querySelector("#vn-dialog-box").onclick = () => {
        stepIdx++;
        if (stepIdx < chapter.steps.length) {
          updateStep();
        } else {
          finishNovel();
        }
      };
    }

    function finishNovel() {
      const prog = getSavedProgress();
      prog.novelRead = true;
      saveProgress(prog);
      modal.remove();

      // Launch the climax encounter duel!
      const enc = chapter.duelEncounter;
      window.UI_DUEL.startDuel({
        aiName: enc.aiName,
        aiFaction: enc.aiFaction,
        aiHp: enc.aiHp,
        aiDeckIds: window.CARDS.filter(c => c.faction === "ONE_PIECE" || (c.universe||'').includes('One Piece')).slice(0, 24).map(c => c.id),
        difficulty: "hard",
        onDone: (winner) => {
          if (winner === "player") {
            window.STORY_ENGINE.showVictoryEpilogue(() => {
              if (window.APP && window.APP.navigate) window.APP.navigate('map');
              if (onComplete) onComplete();
            });
          } else {
            if (onComplete) onComplete();
          }
        }
      });
    }

    updateStep();
    document.body.appendChild(modal);
  }

  // Future Card Buddyfight Multiverse Campaign Map Renderer
  function renderBuddyfightMap() {
    const root = document.getElementById("main-view");
    if (!root) return;

    const prog = getSavedProgress();
    const season = BUDDYFIGHT_SEASONS[prog.currentSeasonIdx] || BUDDYFIGHT_SEASONS[0];

    root.innerHTML = `
      <div class="screen-wrap" style="padding: 12px; height: calc(100vh - 65px); display: flex; flex-direction: column;">
        <!-- Top Map Header -->
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; flex-wrap: wrap; gap: 8px;">
          <div>
            <h2 style="margin: 0; color: #facc15; display: flex; align-items: center; gap: 8px;">
              🗺️ BUDDYFIGHT ÇOKLU EVREN HARİTASI
            </h2>
            <div class="muted" style="font-size: 13px;">${season.name_tr}</div>
          </div>
          <div style="display: flex; gap: 8px;">
            <button class="px-btn px-btn-gold" onclick="window.STORY_ENGINE.startVisualNovel()">
              📖 HİKAYE (YENİ OYUN: EYESHIELD 21 VS ONE PIECE)
            </button>
            <button class="px-btn" onclick="window.APP.navigate('campaign')">
              🏰 Standart Kule
            </button>
          </div>
        </div>

        <!-- Season Selector Tabs (All 5 Buddyfight Seasons) -->
        <div style="display: flex; gap: 6px; overflow-x: auto; padding-bottom: 6px; margin-bottom: 10px;">
          ${BUDDYFIGHT_SEASONS.map((s, idx) => `
            <button class="px-btn ${idx === prog.currentSeasonIdx ? 'px-btn-gold' : ''}" style="white-space: nowrap; font-size: 12px;" onclick="window.STORY_ENGINE.selectSeason(${idx})">
              Sezon ${idx + 1}: ${s.name_en.split(':')[0]}
            </button>
          `).join("")}
        </div>

        <!-- The Kinetic Multiverse Map Canvas / Board -->
        <div style="flex: 1; position: relative; border-radius: 16px; border: 2px solid rgba(250, 204, 21, 0.4); background: ${season.bgGradient}; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.6);">
          <!-- Ambient SVG Map Grid & Connecting Energy Paths -->
          <svg style="position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none;">
            <defs>
              <linearGradient id="pathGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.8"/>
                <stop offset="100%" stop-color="#facc15" stop-opacity="0.8"/>
              </linearGradient>
            </defs>
            ${season.stages.map((st, i) => {
              if (i === 0) return "";
              const prev = season.stages[i - 1];
              return `<line x1="${prev.x}%" y1="${prev.y}%" x2="${st.x}%" y2="${st.y}%" stroke="url(#pathGlow)" stroke-width="4" stroke-dasharray="6,6" opacity="0.85" />`;
            }).join("")}
          </svg>

          <!-- Level Nodes / Boss Pins -->
          ${season.stages.map((st) => {
            const isUnlocked = prog.unlockedStages[st.id] || st.unlocked;
            const isDone = prog.completedStages[st.id];
            return `
              <div style="position: absolute; left: ${st.x}%; top: ${st.y}%; transform: translate(-50%, -50%); cursor: ${isUnlocked ? 'pointer' : 'not-allowed'}; z-index: 10;"
                   onclick="${isUnlocked ? `window.STORY_ENGINE.launchStage('${st.id}')` : `alert('Bu bölüm kilitli! Önceki aşamayı tamamlamalısın.')`}">
                <div style="
                  width: 58px; height: 58px; border-radius: 50%;
                  background: ${isDone ? 'linear-gradient(135deg, #10b981, #059669)' : (isUnlocked ? 'linear-gradient(135deg, #f59e0b, #b45309)' : 'linear-gradient(135deg, #334155, #1e293b)')};
                  border: 3px solid ${isUnlocked ? '#fef08a' : '#64748b'};
                  display: flex; flex-direction: column; align-items: center; justify-content: center;
                  box-shadow: ${isUnlocked ? '0 0 20px rgba(250, 204, 21, 0.7)' : 'none'};
                  transition: transform 0.2s;
                " onmouseover="this.style.transform='scale(1.1)'" onmouseout="this.style.transform='scale(1)'">
                  <span style="font-size: 16px; font-weight: 900; color: #fff;">${isDone ? '★' : st.num}</span>
                  <span style="font-size: 9px; font-weight: bold; color: ${isUnlocked ? '#fef08a' : '#94a3b8'};">LVL</span>
                </div>
                <div style="
                  position: absolute; top: 62px; left: 50%; transform: translateX(-50%);
                  background: rgba(15, 23, 42, 0.9); padding: 4px 8px; border-radius: 6px;
                  border: 1px solid rgba(255,255,255,0.2); white-space: nowrap; font-size: 11px;
                  color: #f8fafc; font-weight: bold; pointer-events: none;
                ">
                  ${st.name} (${st.world})
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }

  function selectSeason(idx) {
    const prog = getSavedProgress();
    prog.currentSeasonIdx = idx;
    saveProgress(prog);
    renderBuddyfightMap();
  }

  function startLevel2Chapter(onComplete) {
    const ch = STORY_CHAPTERS.find(c => c.id === "ch2_inazuma_vs_mha") || STORY_CHAPTERS[0];
    let stepIdx = 0;
    const modal = document.createElement("div");
    modal.id = "vn-level2-start-modal";
    modal.style.cssText = `
      position: fixed; inset: 0; z-index: 100000;
      background: #09090b; display: flex; flex-direction: column;
      user-select: none; font-family: system-ui, -apple-system, sans-serif;
    `;

    function updateStep() {
      const step = ch.steps[stepIdx];
      playTurkishSpeechSfx(step.speaker, step.sound);
      modal.innerHTML = `
        <div style="flex: 1; position: relative; background: ${ch.bg}; display: flex; flex-direction: column; justify-content: flex-end; padding: 20px; overflow: hidden;">
          <div style="position: absolute; top: 16px; left: 20px; right: 20px; display: flex; justify-content: space-between; align-items: center; z-index: 10;">
            <div style="background: rgba(0,0,0,0.8); backdrop-filter: blur(8px); padding: 8px 18px; border-radius: 9999px; border: 1px solid #facc15; color: #facc15; font-weight: bold; font-size: 14px;">
              🏆 ${ch.title_tr}
            </div>
            <button id="lvl2-start-skip-btn" style="background: rgba(239, 68, 68, 0.85); color: #fff; border: 1px solid #fca5a5; padding: 8px 18px; border-radius: 9999px; font-weight: bold; cursor: pointer;">
              DÜELLOYA BAŞLA ⏩
            </button>
          </div>

          <div style="display: flex; justify-content: ${step.side === 'left' ? 'flex-start' : (step.side === 'right' ? 'flex-end' : 'center')}; align-items: flex-end; margin-bottom: 24px; z-index: 5;">
            <div style="width: 110px; height: 110px; border-radius: 50%; background: radial-gradient(circle, ${step.theme}, #0f172a); border: 4px solid #facc15; display: flex; align-items: center; justify-content: center; font-size: 54px; box-shadow: 0 0 25px ${step.theme}; transform: scale(1.05);">
              ${step.avatar}
            </div>
          </div>

          <div style="background: rgba(15, 23, 42, 0.95); backdrop-filter: blur(12px); border: 2px solid ${step.theme}; border-radius: 16px; padding: 22px; box-shadow: 0 10px 40px rgba(0,0,0,0.8); cursor: pointer;" id="lvl2-start-dialog-box">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <span style="color: ${step.theme}; font-weight: 900; font-size: 18px; text-transform: uppercase;">
                ${step.speaker}
              </span>
              <span style="color: #94a3b8; font-size: 12px; font-style: italic;">
                ${step.role}
              </span>
            </div>
            <p style="color: #f8fafc; font-size: 17px; line-height: 1.6; margin: 0; min-height: 55px;">
              "${step.text}"
            </p>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 12px; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 8px;">
              <span style="color: #64748b; font-size: 12px;">Adım ${stepIdx + 1} / ${ch.steps.length} • (Devam için dokun)</span>
              <span style="color: #facc15; font-size: 14px; font-weight: bold;">İlerle ▶</span>
            </div>
          </div>
        </div>
      `;

      modal.querySelector("#lvl2-start-skip-btn").onclick = launchLevel2Duel;
      modal.querySelector("#lvl2-start-dialog-box").onclick = () => {
        stepIdx++;
        if (stepIdx < ch.steps.length) {
          updateStep();
        } else {
          launchLevel2Duel();
        }
      };
    }

    function launchLevel2Duel() {
      modal.remove();

      // Automatically construct and equip My Hero Academia deck for player
      const mhaCards = window.CARDS.filter(c => (c.universe||'').toLowerCase().includes('hero') || String(c.id).startsWith('mha_') || (c.name_tr||'').includes('Deku') || (c.name_tr||'').includes('Bakugo'));
      let playerDeckIds = mhaCards.slice(0, 24).map(c => c.id);
      if (playerDeckIds.length < 24) {
        const fillers = window.CARDS.slice(0, 24 - playerDeckIds.length).map(c => c.id);
        playerDeckIds = playerDeckIds.concat(fillers);
      }

      // Automatically construct Inazuma Eleven Dark Emperors deck for AI
      const inazumaCards = window.CARDS.filter(c => (c.universe||'').toLowerCase().includes('inazuma') || String(c.id).startsWith('inazuma_'));
      let aiDeckIds = inazumaCards.slice(0, 24).map(c => c.id);
      if (aiDeckIds.length < 24) {
        const fillers = window.CARDS.slice(0, 24 - aiDeckIds.length).map(c => c.id);
        aiDeckIds = aiDeckIds.concat(fillers);
      }

      // Temporarily override active deck so player plays as MHA Heroes
      const S = window.APP_STATE;
      let mhaDeck = S.decks.find(d => d.id === "deck_mha_heroes_lvl2");
      if (!mhaDeck) {
        mhaDeck = {
          id: "deck_mha_heroes_lvl2",
          name: "My Hero Academia (Deku & Bakugo Hawaii Adayları)",
          name_tr: "My Hero Academia (Deku & Bakugo Hawaii Adayları)",
          faction: "BUDDYFIGHT",
          cardIds: playerDeckIds
        };
        S.decks.push(mhaDeck);
      } else {
        mhaDeck.cardIds = playerDeckIds;
      }
      S.activeDeckId = mhaDeck.id;
      window.STORE.save();

      window.UI_DUEL.startDuel({
        aiName: "Inazuma Eleven: Dark Emperors (Kazemaru)",
        aiFaction: "SPORTS_ANIME",
        aiHp: 130,
        aiDeckIds: aiDeckIds,
        difficulty: "hard",
        onDone: (winner) => {
          const isWin = (winner === "player");
          showLevel2Outcome(isWin, () => {
            if (isWin) {
              const prog = getSavedProgress();
              prog.completedStages["s1_node2"] = true;
              prog.unlockedStages["s1_node3"] = true;
              saveProgress(prog);
            }
            if (window.APP && window.APP.navigate) window.APP.navigate('map');
            if (onComplete) onComplete(winner);
          });
        }
      });
    }

    updateStep();
    document.body.appendChild(modal);
  }

  function launchStage(stageId) {
    if (stageId === "s1_node2") {
      startLevel2Chapter();
      return;
    }
    let targetStage = null;
    let targetSeasonIdx = 0;
    for (let i = 0; i < BUDDYFIGHT_SEASONS.length; i++) {
      const found = BUDDYFIGHT_SEASONS[i].stages.find(s => s.id === stageId);
      if (found) {
        targetStage = found;
        targetSeasonIdx = i;
        break;
      }
    }
    if (!targetStage) return;

    window.AUDIO.sfx("click");
    
    // Choose appropriate Buddyfight cards for AI
    const pool = window.CARDS.filter(c => c.faction === "BUDDYFIGHT" || (c.universe||'').toLowerCase().includes("buddyfight"));
    const aiCards = pool.slice(0, 24).map(c => c.id);

    window.UI_DUEL.startDuel({
      aiName: targetStage.bossName,
      aiFaction: "BUDDYFIGHT",
      aiHp: targetStage.hp,
      aiDeckIds: aiCards.length >= 20 ? aiCards : window.CARDS.slice(0, 24).map(c => c.id),
      difficulty: "hard",
      onDone: (winner) => {
        if (winner === "player") {
          const prog = getSavedProgress();
          prog.completedStages[stageId] = true;
          // Unlock next stage
          const stages = BUDDYFIGHT_SEASONS[targetSeasonIdx].stages;
          const curIdx = stages.findIndex(s => s.id === stageId);
          if (curIdx >= 0 && curIdx < stages.length - 1) {
            prog.unlockedStages[stages[curIdx + 1].id] = true;
          } else if (targetSeasonIdx < BUDDYFIGHT_SEASONS.length - 1) {
            // Unlock first stage of next season
            prog.unlockedStages[BUDDYFIGHT_SEASONS[targetSeasonIdx + 1].stages[0].id] = true;
          }
          saveProgress(prog);
          renderBuddyfightMap();
        }
      }
    });
  }


  // Epilogue Visual Novel Sequence when player wins the first clash!
  const VICTORY_EPILOGUE = {
    title_tr: "Zafer Sonrası: Hasır Şapkaların Büyük Ziyafeti & Erza'nın Azarı",
    steps: [
      {
        speaker: "Monkey D. Luffy",
        side: "right",
        avatar: "🍖",
        role: "Hasır Şapka Kaptanı",
        image: "assets/cards_art/strawhat_victory_banquet.jpg",
        text: "KAZANDIKKK! ET! ET! DAHA FAZLA ET GETİRİN! Şampiyonluk ziyafeti başlasın! KANPAAII! ZOROO, KADEHLERİ DOLDUR!",
        mood: "ecstatic",
        theme: "#ef4444"
      },
      {
        speaker: "Roronoa Zoro",
        side: "right",
        avatar: "🍶",
        role: "Korsan Avcısı",
        image: "assets/cards_art/strawhat_victory_banquet.jpg",
        text: "Fena düello değildi ufaklıklar. Bizim kaptan düelloyu kazandıysa, bu gecenin hatırına sabaha kadar fıçılar dolusu sake içeceğiz!",
        mood: "grin",
        theme: "#10b981"
      },
      {
        speaker: "Yoichi Hiruma (Deimon Devil Bats)",
        side: "left",
        avatar: "👿",
        role: "Çileden Çıkmış Kaptan",
        image: "assets/cards_art/hiruma_erza_aftermath.jpg",
        text: "KAHRETSİİİN! YA-HAAAA! NASIL KAYBEDERİZ?! Sena, Kurita! Yarından tezi yok günde 500 kilometre koşacaksınız! O hasır şapkalı heriflerin ziyafet masasını roketatarla havaya uçurmazsam bana da Hiruma demesinler!",
        mood: "rage",
        theme: "#eab308"
      },
      {
        speaker: "Sena Kobayakawa",
        side: "left",
        avatar: "😨",
        role: "Eyeshield 21",
        image: "assets/cards_art/hiruma_erza_aftermath.jpg",
        text: "H-Hiruma-san lütfen sakin ol! Silahını masaya doğrultma, hepimiz havaya uçacağız!",
        mood: "terrified",
        theme: "#3b82f6"
      },
      {
        speaker: "Erza Scarlet (Fairy Tail)",
        side: "center",
        avatar: "⚔️",
        role: "Öfkeli Titania",
        image: "assets/cards_art/hiruma_erza_aftermath.jpg",
        text: "HİRUMA! O SİLAHI DERHAL İNDİR! (Gözlerinden şimşekler çakar!) LUFFY, SEN DE AĞZINDAKİ KEMİKLE DÜZGÜN OTUR! Düello mertçe yapıldı ve bitti! Burada kimsenin taşkınlık çıkarmasına, kuralları bozmasına izin vermem! Şimdi ya uslu uslu ziyafete katılıp birbirinizi tebrik edin, ya da hepinizi tek bir kılıç darbesiyle duvara çakarım!",
        mood: "fury_scold",
        theme: "#dc2626"
      },
      {
        speaker: "Natsu Dragneel & Lucy",
        side: "center",
        avatar: "🍖",
        role: "Fairy Tail Loncası",
        image: "assets/cards_art/strawhat_victory_banquet.jpg",
        text: "Erza yine çıldırdı... Luffy, eti bırakıp kaçsak mı ne dersin? Şaka bir yana, harika bir zaferdi! Yaşasın kart arenası!",
        mood: "laugh",
        theme: "#f59e0b"
      }
    ]
  };

  function showVictoryEpilogue(onDone) {
    let stepIdx = 0;
    const modal = document.createElement("div");
    modal.id = "vn-epilogue-modal";
    modal.style.cssText = `
      position: fixed; inset: 0; z-index: 100000;
      background: #09090b; display: flex; flex-direction: column;
      user-select: none; font-family: system-ui, -apple-system, sans-serif;
    `;

    function updateStep() {
      const step = VICTORY_EPILOGUE.steps[stepIdx];
      modal.innerHTML = `
        <div style="flex: 1; position: relative; background: radial-gradient(circle at center, #1e1b4b, #09090b); display: flex; flex-direction: column; justify-content: flex-end; padding: 20px; overflow: hidden;">
          <!-- Top Title Banner -->
          <div style="position: absolute; top: 16px; left: 20px; right: 20px; display: flex; justify-content: space-between; align-items: center; z-index: 10;">
            <div style="background: rgba(0,0,0,0.8); backdrop-filter: blur(8px); padding: 8px 18px; border-radius: 9999px; border: 1px solid #facc15; color: #facc15; font-weight: bold; font-size: 14px;">
              🎉 ${VICTORY_EPILOGUE.title_tr}
            </div>
            <button id="epilogue-skip-btn" style="background: rgba(239, 68, 68, 0.9); color: #fff; border: 1px solid #fca5a5; padding: 8px 18px; border-radius: 9999px; font-weight: bold; cursor: pointer;">
              HARİTAYA GEÇ ⏩
            </button>
          </div>

          <!-- Illustrated Anime Scene Visual -->
          <div style="position: absolute; top: 65px; left: 50%; transform: translateX(-50%); width: 90%; max-width: 620px; height: 42%; border-radius: 16px; overflow: hidden; border: 3px solid ${step.theme}; box-shadow: 0 0 35px ${step.theme}; z-index: 4;">
            <img src="${step.image}" style="width: 100%; height: 100%; object-fit: cover;" alt="">
          </div>

          <!-- Dialog Box -->
          <div style="background: rgba(15, 23, 42, 0.96); backdrop-filter: blur(12px); border: 2px solid ${step.theme}; border-radius: 16px; padding: 20px; box-shadow: 0 10px 40px rgba(0,0,0,0.8); cursor: pointer; z-index: 10;" id="epilogue-dialog-box">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <span style="color: ${step.theme}; font-weight: 900; font-size: 18px; text-transform: uppercase;">
                ${step.avatar} ${step.speaker}
              </span>
              <span style="color: #94a3b8; font-size: 12px; font-style: italic;">
                ${step.role}
              </span>
            </div>
            <p style="color: #f8fafc; font-size: 16px; line-height: 1.6; margin: 0; min-height: 52px;">
              "${step.text}"
            </p>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 10px; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 8px;">
              <span style="color: #64748b; font-size: 12px;">Adım ${stepIdx + 1} / ${VICTORY_EPILOGUE.steps.length} • (Devam için dokun)</span>
              <span style="color: #facc15; font-size: 14px; font-weight: bold;">İlerle ▶</span>
            </div>
          </div>
        </div>
      `;

      modal.querySelector("#epilogue-skip-btn").onclick = closeEpilogue;
      modal.querySelector("#epilogue-dialog-box").onclick = () => {
        stepIdx++;
        if (stepIdx < VICTORY_EPILOGUE.steps.length) {
          updateStep();
        } else {
          closeEpilogue();
        }
      };
    }

    function closeEpilogue() {
      modal.remove();
      if (onDone) onDone();
    }

    updateStep();
    document.body.appendChild(modal);
  }


  // Level 2 Special Win/Loss Dramatic Endings
  const LEVEL2_WIN_SCENE = {
    title_tr: "🏆 ZAFER! DEKU ALTIN TACI KALDIRIYOR, BAKUGO SİVRİ SİVRİ BAKIYOR!",
    steps: [
      {
        speaker: "Izuku Midoriya (Deku)",
        side: "center",
        avatar: "👑",
        role: "Altın Taç Şampiyonu",
        image: "assets/cards_art/mha_hawaii_victory.jpg",
        sound: "victory",
        text: "KAZANDIK! İNANAMIYORUM! İŞTE ALTIN TAÇ KUPASI ELİMİZDE! VE 4 GÜNLÜK HAWAII TATİLİ BİZİM! Herkese çok teşekkür ederim!",
        theme: "#facc15"
      },
      {
        speaker: "Katsuki Bakugo",
        side: "left",
        avatar: "💢",
        role: "Sivri Sivri Bakan Kıskanç Rakip",
        image: "assets/cards_art/mha_hawaii_victory.jpg",
        sound: "grind",
        text: "(Gözlerini kısarak, dişlerini gıcırdatıp ellerinden kıvılcımlar çıkararak Deku'yu süzer...)\n'Tch! O kupayı senin o aptal kafana geçirmem gerekirdi lanet Deku! Hawaii'de plaj voleybolunda seni ezip geçmezsem bana da Bakugo demesinler!'",
        theme: "#ef4444"
      },
      {
        speaker: "Tüm 1-A Sınıfı",
        side: "center",
        avatar: "🌺",
        role: "Hawaii Yolcuları",
        image: "assets/cards_art/mha_hawaii_victory.jpg",
        sound: "fanfare",
        text: "ALOHA HAWAII! Plajlar, dalgalar ve tropik meyveler bizi bekliyor! Yaşasın kahramanlar takımı!",
        theme: "#38bdf8"
      }
    ]
  };

  const LEVEL2_LOSE_SCENE = {
    title_tr: "💀 YENİLGİ! KARANLIK TAKIM TÜM VİLLAİNLERLE MÜTTEFİK OLDU!",
    steps: [
      {
        speaker: "Kazemaru Ichirouta",
        side: "right",
        avatar: "😈",
        role: "Dark Emperors Kaptanı",
        image: "assets/cards_art/dark_emperors_villain_alliance.jpg",
        sound: "defeat",
        text: "Hahaha! Sözümüzü tuttuk! Kahramanlar takımı karanlık futbolun kudreti karşısında diz çöktü! Artık bu dünya bizim!",
        theme: "#8b5cf6"
      },
      {
        speaker: "Tomura Shigaraki & All For One",
        side: "right",
        avatar: "🖐️",
        role: "Kötüler Birliği (League of Villains)",
        image: "assets/cards_art/dark_emperors_villain_alliance.jpg",
        sound: "dark_aura",
        text: "Hoş geldiniz Karanlık İmparatorlar... Aliea taşının yıkıcı gücü ve bizim çürüme kudretimiz birleşti. Artık hiçbir kahraman bizi durduramaz!",
        theme: "#dc2626"
      },
      {
        speaker: "Izuku Midoriya & Bakugo",
        side: "left",
        avatar: "⚡",
        role: "Yıkılmış Kahramanlar",
        image: "assets/cards_art/dark_emperors_villain_alliance.jpg",
        sound: "alarm",
        text: "Hayır... Olamaz! Karanlık takım ve tüm kötüler bir araya geldi... Hemen güçlenip intikam maçına hazırlanmalıyız!",
        theme: "#f97316"
      }
    ]
  };

  function showLevel2Outcome(isWin, onDone) {
    const scene = isWin ? LEVEL2_WIN_SCENE : LEVEL2_LOSE_SCENE;
    let stepIdx = 0;
    const modal = document.createElement("div");
    modal.id = "vn-level2-outcome-modal";
    modal.style.cssText = `
      position: fixed; inset: 0; z-index: 100000;
      background: #09090b; display: flex; flex-direction: column;
      user-select: none; font-family: system-ui, -apple-system, sans-serif;
    `;

    function updateStep() {
      const step = scene.steps[stepIdx];
      // Play procedural Turkish sound effect
      playTurkishSpeechSfx(step.speaker, step.sound);

      modal.innerHTML = `
        <div style="flex: 1; position: relative; background: radial-gradient(circle at center, #1e1b4b, #09090b); display: flex; flex-direction: column; justify-content: flex-end; padding: 20px; overflow: hidden;">
          <div style="position: absolute; top: 16px; left: 20px; right: 20px; display: flex; justify-content: space-between; align-items: center; z-index: 10;">
            <div style="background: rgba(0,0,0,0.85); backdrop-filter: blur(8px); padding: 8px 18px; border-radius: 9999px; border: 1px solid ${isWin ? '#facc15' : '#ef4444'}; color: ${isWin ? '#facc15' : '#f87171'}; font-weight: bold; font-size: 14px;">
              ${scene.title_tr}
            </div>
            <button id="lvl2-close-btn" style="background: rgba(239, 68, 68, 0.9); color: #fff; border: 1px solid #fca5a5; padding: 8px 18px; border-radius: 9999px; font-weight: bold; cursor: pointer;">
              HARİTAYA GEÇ ⏩
            </button>
          </div>

          <div style="position: absolute; top: 65px; left: 50%; transform: translateX(-50%); width: 92%; max-width: 620px; height: 42%; border-radius: 16px; overflow: hidden; border: 3px solid ${step.theme}; box-shadow: 0 0 35px ${step.theme}; z-index: 4;">
            <img src="${step.image}" style="width: 100%; height: 100%; object-fit: cover;" alt="">
          </div>

          <div style="background: rgba(15, 23, 42, 0.96); backdrop-filter: blur(12px); border: 2px solid ${step.theme}; border-radius: 16px; padding: 20px; box-shadow: 0 10px 40px rgba(0,0,0,0.8); cursor: pointer; z-index: 10;" id="lvl2-dialog-box">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <span style="color: ${step.theme}; font-weight: 900; font-size: 18px; text-transform: uppercase;">
                ${step.avatar} ${step.speaker}
              </span>
              <span style="color: #94a3b8; font-size: 12px; font-style: italic;">
                ${step.role}
              </span>
            </div>
            <p style="color: #f8fafc; font-size: 16px; line-height: 1.6; margin: 0; min-height: 52px; white-space: pre-line;">
              "${step.text}"
            </p>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 10px; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 8px;">
              <span style="color: #64748b; font-size: 12px;">Adım ${stepIdx + 1} / ${scene.steps.length} • (Devam için dokun)</span>
              <span style="color: #facc15; font-size: 14px; font-weight: bold;">İlerle ▶</span>
            </div>
          </div>
        </div>
      `;

      modal.querySelector("#lvl2-close-btn").onclick = closeOutcome;
      modal.querySelector("#lvl2-dialog-box").onclick = () => {
        stepIdx++;
        if (stepIdx < scene.steps.length) {
          updateStep();
        } else {
          closeOutcome();
        }
      };
    }

    function closeOutcome() {
      modal.remove();
      if (onDone) onDone();
    }

    updateStep();
    document.body.appendChild(modal);
  }

  function playTurkishSpeechSfx(speaker, soundType) {
    try {
      if (window.AUDIO && window.AUDIO.sfx) {
        if (soundType === "howitzer" || soundType === "explosive") window.AUDIO.sfx("crit");
        else if (soundType === "dark_aura") window.AUDIO.sfx("shield");
        else if (soundType === "victory") window.AUDIO.sfx("victory");
        else if (soundType === "defeat") window.AUDIO.sfx("defeat");
        else window.AUDIO.sfx("click");
      }
      // Native SpeechSynthesis in Turkish if available on device
      if ('speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined') {
        window.speechSynthesis.cancel();
        let voiceLine = "";
        if (speaker.includes("Bakugo")) voiceLine = "Şayni! Patla geber Deku!";
        else if (speaker.includes("Deku")) voiceLine = "One For All Detroit Smash!";
        else if (speaker.includes("Kazemaru")) voiceLine = "Karanlık anka şutu!";
        else if (speaker.includes("Spiker")) voiceLine = "Altın Taç Kupası ve Hawaii tatili başlıyor!";
        if (voiceLine) {
          const u = new SpeechSynthesisUtterance(voiceLine);
          u.lang = "tr-TR";
          u.rate = speaker.includes("Bakugo") ? 1.25 : 1.0;
          u.pitch = speaker.includes("Bakugo") ? 1.2 : 1.0;
          window.speechSynthesis.speak(u);
        }
      }
    } catch(e) {}
  }

  window.STORY_ENGINE = {
    startLevel2Chapter,
    showLevel2Outcome,
    playTurkishSpeechSfx,
    showVictoryEpilogue,
    startVisualNovel,
    renderBuddyfightMap,
    selectSeason,
    launchStage
  };
})();
