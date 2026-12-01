/**
 * FUTURE CARD BUDDYFIGHT WIKIPEDIA & ALL-SLEEVES EXPANSION ENGINE
 * 100% Complete Sleeve Collection, Lore, Worlds, Flags & Rules Encyclopedia
 */
(function() {
  'use strict';

  const BuddyfightWiki = {
    worlds: [
      { id: "dragon", name: "Dragon World", flag: "Sleeve6.png", desc: "A world of courage and honor inhabited by powerful Armorknight and Sun Dragon warriors." },
      { id: "danger", name: "Danger World", flag: "Sleeve7.png", desc: "A savage prehistoric world where Duel Dragons and Tyrant warriors battle under harsh survival laws." },
      { id: "magic", name: "Magic World", flag: "Sleeve8.png", desc: "An arcane realm of wizards, demons, shadow sorcery, and high-tier spell combinations." },
      { id: "katana", name: "Katana World", flag: "Sleeve9.png", desc: "A feudal Japanese realm of Ninja secret arts, Skull Warriors, and Japanese Blades." },
      { id: "ancient", name: "Ancient World", flag: "Sleeve20.png", desc: "A primordial realm where Colossal Raging Raging Dragons reign with multiple Soulguard lives." },
      { id: "dungeon", name: "Dungeon World", flag: "Sleeve21.png", desc: "An RPG adventuring world filled with Adventurers, Knights, Demon Lords, and Quests." },
      { id: "legend", name: "Legend World", flag: "Sleeve22.png", desc: "A realm of Mythological gods, heroes, Fairies, Norse Asgardians, and Arthurian Knights." },
      { id: "darkness", name: "Darkness Dragon World", flag: "Sleeve23.png", desc: "A shadowy abyss of Black Dragons, Death, and Spectres using Death Count manipulation." },
      { id: "hero", name: "Hero World", flag: "Sleeve24.png", desc: "A futuristic realm of Cyber heroes, Super Robots, and Kamen Rider-esque transforming fighters." },
      { id: "star_dragon", name: "Star Dragon World", flag: "Sleeve25.png", desc: "A cosmic dimension where Neo Dragons, Jackknife, and Cross Astrologia navigate the universe." },
      { id: "lost", name: "Lost World", flag: "Sleeve51.png", desc: "The forbidden dimension of Dimension Dragons and Vanity, replacing the main deck with ultra-broken powers." }
    ],

    openWikiModal: function() {
      let modal = document.getElementById('bf-wiki-modal');
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'bf-wiki-modal';
        document.body.appendChild(modal);
      }

      const sleeves = window.BUDDYFIGHT_SLEEVE_GALLERY || [];
      const curSleeve = (window.APP_STATE && window.APP_STATE.settings && window.APP_STATE.settings.activeSleeve) || "bf_sleeve1";

      modal.innerHTML = `
        <div style="position:fixed;inset:0;background:rgba(0,0,0,0.85);backdrop-filter:blur(8px);z-index:999999;display:flex;align-items:center;justify-content:center;padding:12px;">
          <div style="background:#0f172a;border:2px solid #38bdf8;border-radius:12px;width:95%;max-width:980px;height:90vh;display:flex;flex-direction:column;box-shadow:0 0 50px rgba(56,189,248,0.5);overflow:hidden;">
            <!-- Header -->
            <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 18px;background:linear-gradient(90deg,#1e1b4b,#0f172a);border-bottom:1px solid #38bdf8;">
              <div style="display:flex;align-items:center;gap:10px;">
                <span style="font-size:24px;">🐉</span>
                <div>
                  <h2 style="margin:0;font-size:18px;color:#38bdf8;font-weight:900;">FUTURE CARD BUDDYFIGHT WIKIPEDIA & KILIF ARŞİVİ</h2>
                  <span style="font-size:11px;color:#94a3b8;">${sleeves.length} Resmi Kılıf • 11 Resmi Dünya • Kurallar ve Ansiklopedi</span>
                </div>
              </div>
              <button onclick="document.getElementById('bf-wiki-modal').remove()" style="background:#ef4444;color:#fff;border:none;border-radius:6px;padding:6px 14px;font-weight:bold;cursor:pointer;">✕ KAPAT</button>
            </div>

            <!-- Tabs -->
            <div style="display:flex;gap:8px;padding:8px 16px;background:#090d16;border-bottom:1px solid #1e293b;">
              <button id="tab-btn-sleeves" onclick="window.BuddyfightWiki.switchTab('sleeves')" style="background:#2563eb;color:#fff;border:none;padding:6px 14px;border-radius:6px;font-weight:bold;cursor:pointer;">🎴 TÜM KILIFLAR (${sleeves.length})</button>
              <button id="tab-btn-worlds" onclick="window.BuddyfightWiki.switchTab('worlds')" style="background:#1e293b;color:#94a3b8;border:none;padding:6px 14px;border-radius:6px;font-weight:bold;cursor:pointer;">🌍 11 RESMİ DÜNYA & BAYRAKLAR</button>
              <button id="tab-btn-rules" onclick="window.BuddyfightWiki.switchTab('rules')" style="background:#1e293b;color:#94a3b8;border:none;padding:6px 14px;border-radius:6px;font-weight:bold;cursor:pointer;">📜 OYUN KURALLARI (BUDDY & SOULGUARD)</button>
            </div>

            <!-- Content Area -->
            <div id="bf-wiki-content" style="flex:1;overflow-y:auto;padding:16px;"></div>
          </div>
        </div>
      `;

      this.switchTab('sleeves');
    },

    switchTab: function(tab) {
      const content = document.getElementById('bf-wiki-content');
      if (!content) return;

      const sleevesBtn = document.getElementById('tab-btn-sleeves');
      const worldsBtn = document.getElementById('tab-btn-worlds');
      const rulesBtn = document.getElementById('tab-btn-rules');

      if (sleevesBtn) sleevesBtn.style.background = tab === 'sleeves' ? '#2563eb' : '#1e293b';
      if (worldsBtn) worldsBtn.style.background = tab === 'worlds' ? '#2563eb' : '#1e293b';
      if (rulesBtn) rulesBtn.style.background = tab === 'rules' ? '#2563eb' : '#1e293b';

      if (tab === 'sleeves') {
        const sleeves = window.BUDDYFIGHT_SLEEVE_GALLERY || [];
        const curSleeve = (window.APP_STATE && window.APP_STATE.settings && window.APP_STATE.settings.activeSleeve) || "bf_sleeve1";

        content.innerHTML = `
          <div style="margin-bottom:12px;font-size:13px;color:#cbd5e1;background:rgba(30,41,59,0.7);padding:8px 12px;border-radius:8px;">
            💡 İstediğin resmi Future Card Buddyfight kılıfına tıkla; anında tüm destelerinin ve oyundaki kartlarının arka planı olarak ayarlansın!
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill, minmax(130px, 1fr));gap:12px;">
            ${sleeves.map(sl => `
              <div onclick="window.BuddyfightWiki.equipSleeve('${sl.id}')" style="background:#1e293b;border:2px solid ${sl.id === curSleeve ? '#38bdf8' : '#334155'};border-radius:8px;padding:8px;display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer;transition:transform 0.15s;text-align:center;">
                <img src="${sl.art}" alt="${sl.name}" style="width:75px;height:105px;object-fit:cover;border-radius:4px;box-shadow:0 4px 10px rgba(0,0,0,0.8);">
                <span style="font-size:11px;font-weight:bold;color:#f8fafc;line-height:1.2;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;">${sl.name}</span>
                <span style="font-size:10px;color:${sl.id === curSleeve ? '#38bdf8' : '#64748b'};font-weight:bold;">${sl.id === curSleeve ? '✓ AKTİF' : 'KUŞAN'}</span>
              </div>
            `).join('')}
          </div>
        `;
      } else if (tab === 'worlds') {
        content.innerHTML = `
          <div style="display:grid;grid-template-columns:repeat(auto-fill, minmax(280px, 1fr));gap:14px;">
            ${this.worlds.map(w => `
              <div style="background:#1e293b;border:1px solid #334155;border-radius:8px;padding:12px;display:flex;gap:12px;align-items:center;">
                <img src="assets/sleeves/${w.flag}" alt="${w.name}" style="width:65px;height:90px;object-fit:cover;border-radius:4px;box-shadow:0 4px 10px rgba(0,0,0,0.8);">
                <div>
                  <h3 style="margin:0 0 4px 0;font-size:14px;color:#fbbf24;">${w.name}</h3>
                  <p style="margin:0;font-size:11px;color:#94a3b8;line-height:1.4;">${w.desc}</p>
                </div>
              </div>
            `).join('')}
          </div>
        `;
      } else if (tab === 'rules') {
        content.innerHTML = `
          <div style="color:#e2e8f0;font-size:13px;line-height:1.7;background:#1e293b;padding:16px;border-radius:8px;">
            <h3 style="color:#38bdf8;margin-top:0;">Future Card Buddyfight Resmi Temel Kuralları:</h3>
            <ul>
              <li><strong>Buddy Monster:</strong> Oyun başında destenden 1 canavarı Buddy olarak seçersin. Bu canavar sahaya indiğinde sana +1 Can (Life) kazandırır.</li>
              <li><strong>3 Şerit (V-Formasyonu):</strong> Sol, Merkez ve Sağ şeritler. Merkezde yaratık varken oyuncuya doğrudan saldırı yapılamaz.</li>
              <li><strong>Gauge (Gösterge):</strong> Yaratık çağırmak ve büyü kullanmak için harcanan kaynak. Her tur başında +1 Gauge şarj edilir.</li>
              <li><strong>Soulguard (Ruh Kalkanı):</strong> Bazı yaratıkların altına birden fazla kart konur. Yok edildiklerinde canavar ölmez, alttaki kart mezarlığa gider.</li>
              <li><strong>Impact (Son Darbe):</strong> Rakip canı düştüğünde oynanan ve oyunu anında bitirebilen nihai bitirici kartlar.</li>
            </ul>
          </div>
        `;
      }
    },

    equipSleeve: function(sleeveId) {
      const sleeves = window.BUDDYFIGHT_SLEEVE_GALLERY || [];
      const item = sleeves.find(s => s.id === sleeveId || s.file === sleeveId);
      const fileToEquip = item ? item.file : sleeveId;
      const artPath = item ? item.art : ("assets/sleeves/" + sleeveId);

      if (!window.APP_STATE.settings) window.APP_STATE.settings = {};
      window.APP_STATE.settings.activeSleeve = sleeveId;
      window.APP_STATE.settings.activeSleeveArt = artPath;
      if (window.STORE) {
        window.STORE.activeSleeve = sleeveId;
        window.STORE.activeSleeveArt = artPath;
        window.STORE.save();
      }

      // Live update any visible deck on playmat
      const deckImgs = document.querySelectorAll('.bsc-deck-cardwrap img, [data-deck-pill="player"] img, .pcard-bf-backimg');
      deckImgs.forEach(img => {
        img.src = artPath;
      });

      if (window.AUDIO) window.AUDIO.sfx("fanfare");
      this.switchTab('sleeves');

      // Floating confirmation toast
      const toast = document.createElement("div");
      toast.style.cssText = "position:fixed;top:20px;left:50%;transform:translateX(-50%);background:linear-gradient(135deg,#059669,#10b981);color:#fff;font-weight:900;padding:10px 24px;border-radius:99px;box-shadow:0 10px 25px rgba(0,0,0,0.8);z-index:9999999;font-size:14px;border:2px solid #fff;";
      toast.innerHTML = "✅ KILIF KUŞANILDI: " + (item ? item.name : sleeveId);
      document.body.appendChild(toast);
      setTimeout(() => toast.remove(), 2500);
    }
  };

  window.BuddyfightWiki = BuddyfightWiki;
})();
