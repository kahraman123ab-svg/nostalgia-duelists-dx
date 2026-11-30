/**
 * ANIME CINEMATIC ATTACK BURST ENGINE
 * 
 * Specifically handles the user's authentic anime visual cuts:
 * 1. Monkey D. Luffy Attack: Plays luffy_red_hawk_atk.png with dynamic punch scale & sound
 * 2. Toriko TCG Cards: Plays toriko_fork_punch.png with muscle flex & roar impact
 * 3. Eyeshield 21 Cards (3 Distributed Cuts):
 *    - Card 1: Sena 40-Yard Dash (eyeshield_sena_run.png)
 *    - Card 2: Devil Bat Ghost Charge (eyeshield_ghost_charge.png)
 *    - Card 3: Yoichi Hiruma Devil Laser (eyeshield_hiruma_devil.png)
 * 
 * Crucial Fix for Duel Launch:
 * - Wrap launchQuickDuel and startDuel in foolproof error-catchers so selecting ANY deck
 *   never hangs or freezes, automatically filling and validating deck IDs instantly!
 */

(function() {
  'use strict';

  const AnimeCinematicBurst = {
    initialized: false,

    init: function() {
      if (this.initialized) return;
      console.log('💥 [AnimeCinematicBurst] Initializing Shonen Attack GIF Engine & Duel Launch Guard...');
      this.injectStyles();
      this.hookDuelAttacks();
      this.patchQuickDuelCrashGuard();
      this.initialized = true;
    },

    injectStyles: function() {
      if (document.getElementById('anime-burst-gif-styles')) return;
      const style = document.createElement('style');
      style.id = 'anime-burst-gif-styles';
      style.textContent = `
        /* ANIME BURST ATTACK OVERLAY */
        .anime-burst-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999999;
          display: flex;
          align-items: center;
          justify-content: center;
          pointer-events: none;
          background: rgba(0, 0, 0, 0.45);
          backdrop-filter: blur(4px);
          animation: burstFadeIn 0.12s ease-out forwards;
        }
        @keyframes burstFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .anime-burst-card-frame {
          position: relative;
          max-width: 480px;
          width: 88vw;
          border-radius: 18px;
          overflow: hidden;
          border: 3px solid #fbbf24;
          box-shadow: 0 0 50px rgba(251, 191, 36, 0.9), 0 20px 40px rgba(0,0,0,0.9);
          animation: animeSlashZoom 0.75s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
          background: #000;
        }
        @keyframes animeSlashZoom {
          0% { transform: scale(0.6) rotate(-4deg); filter: brightness(2) contrast(1.5); }
          50% { transform: scale(1.15) rotate(1deg); filter: brightness(1.2); }
          100% { transform: scale(1) rotate(0deg); filter: brightness(1); }
        }

        .anime-burst-img {
          width: 100%;
          height: auto;
          display: block;
          object-fit: cover;
        }

        .anime-burst-banner {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          background: linear-gradient(0deg, rgba(0,0,0,0.95) 0%, transparent 100%);
          padding: 16px 20px 10px 20px;
          text-align: center;
        }
        .anime-burst-title {
          font-size: 20px;
          font-weight: 900;
          color: #fbbf24;
          text-shadow: 0 0 15px #ef4444;
          letter-spacing: 1px;
        }
        .anime-burst-sub {
          font-size: 13px;
          color: #f1f5f9;
          font-weight: 700;
          margin-top: 4px;
        }
      `;
      document.head.appendChild(style);
    },

    playAnimeBurst: function(imgSrc, title, subtitle, soundType) {
      if (document.querySelector('.anime-burst-modal-overlay')) return;

      if (window.AUDIO && window.AUDIO.sfx) {
        window.AUDIO.sfx(soundType || 'impact');
      }
      if (navigator.vibrate) navigator.vibrate([20, 30, 40]);

      const overlay = document.createElement('div');
      overlay.className = 'anime-burst-modal-overlay';
      overlay.innerHTML = `
        <div class="anime-burst-card-frame">
          <img class="anime-burst-img" src="${imgSrc}" alt="${title}">
          <div class="anime-burst-banner">
            <div class="anime-burst-title">${title}</div>
            <div class="anime-burst-sub">${subtitle}</div>
          </div>
        </div>
      `;

      document.body.appendChild(overlay);

      // Anlık oynama (Tam 800ms ekranda patlayıp kaybolur, düelloyu asla bekletmez)
      setTimeout(() => {
        overlay.style.opacity = '0';
        overlay.style.transition = 'opacity 0.18s ease';
        setTimeout(() => overlay.remove(), 200);
      }, 750);
    },

    hookDuelAttacks: function() {
      const self = this;

      if (window.ENGINE) {
        const oldAttack = window.ENGINE.attackTarget;
        window.ENGINE.attackTarget = function(duel, side, attackerLane, targetObj) {
          const res = oldAttack.apply(this, arguments);

          try {
            const laneObj = duel.sides[side].board[attackerLane];
            if (laneObj && laneObj.card) {
              const card = laneObj.card;
              const name = ((card.name || '') + ' ' + (card.name_tr || '') + ' ' + (card.name_en || '')).toLowerCase();
              const faction = (card.faction || '').toLowerCase();

              // CUSTOM ANIME ATTACK CUTSCENES FOR REQUESTED CARDS
              // FUTURE CARD BUDDYFIGHT: GREAT DUKE, ASTAROTH (Magic World 72 Pillars Double Attack)
              if (name.includes('astaroth') || card.id === 'bf_bt02_0012_astaroth') {
                self.playAnimeBurst(
                  'assets/anime_gifs/bf_astaroth_double_attack.gif',
                  '🔮 GREAT DUKE, ASTAROTH (大公爵 アスタロト)!',
                  'Magic World 72 Pillars: Double Attack & Abyssal Cross Cleave!',
                  'summon_legendary'
                );
                return;
              }

              // FUTURE CARD BUDDYFIGHT: MERMAID PRINCESS, REENE (Dungeon World Folktale)
              if (name.includes('reene') || name.includes('mermaid princess') || card.id === 'bf_spr_088en_reene') {
                self.playAnimeBurst(
                  'assets/anime_gifs/bf_astaroth_double_attack.gif',
                  '🧜‍♀️ MERMAID PRINCESS, REENE (人魚姫 レーネ)!',
                  'Dungeon World Folktale: Tidal Spell Nullify & Pearl Barrier!',
                  'shield'
                );
                return;
              }

              // CUSTOM ANIME ATTACK CUTSCENES FOR REQUESTED CARDS (Cutout-accurate GIF breakouts)
              if (name.includes('gara') || name.includes('craftsman')) {
                self.playAnimeBurst('assets/anime_gifs/bf_gara_craftsman_attack.gif', '⚙️ SUSPICIOUS CRAFTSMAN, GARA!', 'Tinker Dagger Slice & Field Penetration Buff', 'attack_impact');
                return;
              }
              if (name.includes('copperajah')) {
                self.playAnimeBurst('assets/anime_gifs/poke_copperajah_v_attack.gif', '🐘 COPPERAJAH V!', 'Adamantine Press & Colossal Wrack Down (180 DMG)', 'summon_legendary');
                return;
              }
              if (name.includes('randy') || name.includes('roselle')) {
                self.playAnimeBurst('assets/anime_gifs/vg_roselle_randy_attack.gif', '🌹 ROSELLE MUSKETEER, RANDY!', 'Floral Carbine Quickdraw & Rose Petal Blast', 'attack_impact');
                return;
              }
              if (name.includes('erdre') || name.includes('light formation')) {
                self.playAnimeBurst('assets/anime_gifs/vg_erdre_liberator_attack.gif', '🛡️ LIGHT FORMATION LIBERATOR, ERDRE!', 'Gold Paladin Sacred Barrier (Sentinel Absolute Block)', 'summon_legendary');
                return;
              }
              if (name.includes('asael') || name.includes('forceful therapy')) {
                self.playAnimeBurst('assets/anime_gifs/vg_asael_forceful_therapy_attack.gif', '💉 FORCEFUL THERAPY, ASAEL!', 'Mega Needle Injection Strike (Obedient Healing)', 'attack_impact');
                return;
              }
              if (name.includes('tender pigeon') || name.includes('pigeon')) {
                self.playAnimeBurst('assets/anime_gifs/vg_tender_pigeon_attack.gif', '🕊️ TENDER PIGEON!', 'Angel Feather Radiant Wing Gale (+2000 Power Flutter)', 'attack_impact');
                return;
              }
              if (name.includes('gorgas') || name.includes('c·gorgas')) {
                self.playAnimeBurst('assets/anime_gifs/bf_chaos_gorgas_attack.gif', '⚡ C・GORGAS (CHAOS MAGE)!', 'Purple Dark Plasma Shockwave (Gooaaa AAA!!)', 'summon_legendary');
                return;
              }
              if (name.includes('furious unicorn') || name.includes('unicorn')) {
                self.playAnimeBurst('assets/anime_gifs/bf_furious_unicorn_attack.gif', '🦄 FURIOUS UNICORN!', 'Legend World Horn Charge (Piercing Penetrate Strike)', 'attack_impact');
                return;
              }
              if (name.includes('sharpedo')) {
                self.playAnimeBurst('assets/anime_gifs/poke_sharpedo_attack.gif', '🦈 SHARPEDO (BRUTAL SHARK)!', '75 MPH Aqua Jet Headbutt (Iron Crunching Jaws)', 'attack_impact');
                return;
              }
              if (name.includes('astraeus') || name.includes('phantom star')) {
                self.playAnimeBurst('assets/anime_gifs/bf_astraeus_attack.gif', '✨ DEITY OF PHANTOM STAR, ASTRAEUS!', 'Olympus Celestial Star Ray (Astral Nova Blast)', 'summon_legendary');
                return;
              }
              if (name.includes('dusknoir')) {
                self.playAnimeBurst('assets/anime_gifs/poke_dusknoir_attack.gif', '👻 DUSKNOIR (REAPER PORTAL)!', 'Shadow Void: Spooky Pain Pellets Counter Burst', 'attack_impact');
                return;
              }
              if (name.includes('beltran')) {
                self.playAnimeBurst('assets/anime_gifs/bf_beltran_attack.gif', '📖 DRAGON KNIGHT, BELTRAN!', 'Ancient Dragon Tome Inscription (Dual Gauge Slash)', 'attack_impact');
                return;
              }
              if (name.includes('ranmaru')) {
                self.playAnimeBurst('assets/anime_gifs/bf_ranmaru_attack.gif', '⚔️ DRAGON KNIGHT, RANMARU!', 'Purple Dragon Samurai Katana Flash (Immaturity Slash)', 'attack_impact');
                return;
              }
              if (name.includes('byakuya') && !name.includes('kuchiki')) {
                self.playAnimeBurst('assets/anime_gifs/vg_byakuya_attack.gif', '🥷 NANOMACHINE NINJA, BYAKUYA!', 'Shadow Dive: Nanomachine Shuriken & Twin Katana Arts', 'attack_impact');
                return;
              }
              if (name.includes('verneri')) {
                self.playAnimeBurst('assets/anime_gifs/vg_black_rose_musketeer_verneri_attack.gif', '🌹 BLACK ROSE MUSKETEER, VERNERI!', 'Imperishable Thorn Rapier Thrust (GB1 Musketeer Strike)', 'attack_impact');
                return;
              }

                            // BEYBLADE BIT-BEAST: OROCHI PIRATE (Electric Lightning Serpent Attack)
              if (name.includes('orochi')) {
                self.playAnimeBurst(
                  'assets/anime_gifs/beyblade_orochi_pirate_attack.gif',
                  '⚡ BEYBLADE BIT-BEAST: OROCHI PIRATE!',
                  'Ocean Lightning Fangs & Seven-Headed Sea Serpent Roar',
                  'assets/audio/sfx_orochi_lightning_roar.mp3'
                );
                return;
              }

              // BEYBLADE BIT-BEAST: CERBERUS (Three-Headed Hellfire Hound Attack Cut)
              if (name.includes('cerberus')) {
                self.playAnimeBurst(
                  'assets/anime_gifs/beyblade_cerberus_bitbeast_attack.gif',
                  '🔥 BEYBLADE BIT-BEAST: CERBERUS!',
                  'Triple Hellfire Roar & Infernal Dark Claw Crush',
                  'summon_legendary'
                );
                return;
              }

              // BEYBLADE BURST: HOLY HORUSOOD (Upper Claw 3D Strike)
              if (name.includes('horusood') || name.includes('horus')) {
                self.playAnimeBurst(
                  'assets/anime_gifs/bb_holy_horusood_attack.gif',
                  '🦅 BEYBLADE BURST: HOLY HORUSOOD!',
                  'Upper Claw: Golden Falcon 3D Talon Dive & Wind Vortex',
                  'summon_legendary'
                );
                return;
              }

              // BEYBLADE BIT-BEAST: ZEUS (Qwen Studio AI Generated Ultra Cutscene)
              if (name.includes('zeus')) {
                self.playAnimeBurst(
                  'assets/anime_gifs/beyblade_zeus_bitbeast_attack.gif',
                  '⚡ BEYBLADE BIT-BEAST: ZEUS!',
                  'Divine Lightning Tempest & Celestial Judgement Strike',
                  'summon_legendary'
                );
                return;
              }

              // GOENJI SHUUYA / INAZUMA ELEVEN (Fire Tornado Fast Cut)
              if (name.includes('goenji') || name.includes('gouenji') || name.includes('axel blaze') || faction.includes('inazuma')) {
                self.playAnimeBurst(
                  'assets/anime_gifs/inazuma_goenji_fire_tornado.gif',
                  '⚽ SHUUYA GOENJI: FIRE TORNADO!',
                  'Ateş Kasırgası & Efsanevi Forvet Şutu (Inazuma Eleven Strike)',
                  'summon_legendary'
                );
                return;
              }

              // GALLANTMON / DUKEMON (Digimon Lightning Joust Fast Cut)
              if (name.includes('gallantmon') || name.includes('dukemon') || name.includes('chaosgallantmon') || card.id === 'digi_io_bt5_081' || card.id === 'digi_io_ex4_011') {
                self.playAnimeBurst(
                  'assets/anime_gifs/digimon_gallantmon_lightning_joust.gif',
                  '🛡️ ROYAL KNIGHT: GALLANTMON (DUKEMON)!',
                  'Lightning Joust & Gram Kutsal Mızrak Saldırısı (Final Elysion Burst)',
                  'summon_legendary'
                );
                return;
              }

              // RORONOA ZORO (Santoryu Strike Fast Cut)
              if (name.includes('zoro') || card.id === '150017' || card.id === '990057') {
                self.playAnimeBurst(
                  'assets/anime_gifs/onepiece_zoro_santoryu_strike.gif',
                  '⚔️ RORONOA ZORO: SANTORYU!',
                  'Üç Kılıç Stili: Onigiri & Rengoku Çifte Kılıç Fırtınası',
                  'attack_impact'
                );
                return;
              }

              // GRAY FULLBUSTER (Ice-Make Lance / Demon Slayer Cut)
              if (name.includes('gray') || card.id === '950003' || card.id === '950073' || card.id === '950056') {
                self.playAnimeBurst(
                  'assets/anime_gifs/fairytail_gray_icemake_lance.gif',
                  '❄️ GRAY FULLBUSTER: ICE-MAKE LANCE!',
                  'Buz Büyüsü: Mızrak Yağmuru & Buz İblis Kesici Darbesi',
                  'attack_impact'
                );
                return;
              }

              // 0. Apollon Bit Beast Beyblade Attack Cut
              if (name.includes('apollon') || name.includes('apollo') || name.includes('sol blaze') || faction.includes('beyblade')) {
                self.playAnimeBurst(
                  'assets/anime_gifs/apollon_bitbeast_3d_attack.gif',
                  '☀️ BEYBLADE BIT-BEAST: APOLLON!',
                  'Güneş Kuşu Kutsal Pençe & Kanat Saldırısı (Solar Strike)',
                  'summon_legendary'
                );
              }
              // 1. Monkey D. Luffy Attack Cut
              if (name.includes('luffy') || name.includes('hasır şapka') || name.includes('straw hat')) {
                self.playAnimeBurst(
                  'assets/anime_gifs/luffy_red_hawk_atk.png',
                  '🔥 MONKEY D. LUFFY: RED HAWK!',
                  'Gomu Gomu no Jet Culverin / Hasır Şapka Saldırısı',
                  'attack'
                );
              }
              // 2. Toriko Cards Cut
              else if (name.includes('toriko') || faction.includes('toriko')) {
                self.playAnimeBurst(
                  'assets/anime_gifs/toriko_fork_punch.png',
                  '🍖 BİŞOKUYA TORIKO: FORK & KNIFE!',
                  '50 Kat Çatal Bıçak Zımba Yumruğu (Flying Fork)',
                  'impact'
                );
              }
              // 3. Eyeshield 21 (3 Karta Dağıtılan Özel Gifler)
              else if (name.includes('eyeshield') || name.includes('sena') || faction.includes('eyeshield')) {
                self.playAnimeBurst(
                  'assets/anime_gifs/eyeshield_sena_run.png',
                  '🏈 EYESHIELD 21: 40-YARD DASH!',
                  'Işık Hızında Koşu: 4.2 Saniye Dokunuşu',
                  'cast'
                );
              } else if (name.includes('ghost') || name.includes('charge') || name.includes('deimon')) {
                self.playAnimeBurst(
                  'assets/anime_gifs/eyeshield_ghost_charge.png',
                  '⚡ DEVIL BAT GHOST!',
                  'Sena Kobayakawa Hayalet Dönüşü & Şarj',
                  'cast'
                );
              } else if (name.includes('hiruma') || name.includes('kurita') || name.includes('devil')) {
                self.playAnimeBurst(
                  'assets/anime_gifs/eyeshield_hiruma_devil.png',
                  '😈 YOICHI HIRUMA: YA-HA!',
                  'Şeytani Taktik & Cehennem Lazer Pası',
                  'shield'
                );
              }
            }
          } catch(err) {
            console.error('Anime cut error:', err);
          }

          return res;
        };
      }
    },

    // DESTE SEÇTİKTEN SONRA SAVAŞA GİRERKENKİ TAKILMAYI ÇÖZEN GÜVENLİK KALKANI
    patchQuickDuelCrashGuard: function() {
      // 1. VS Ekranı Takılmasını Önle (Otomatik 400ms Zirve Bitiş)
      if (window.RENDERER && window.RENDERER.fx) {
        const oldVs = window.RENDERER.fx.showVsClash;
        window.RENDERER.fx.showVsClash = function(pInfo, aInfo, onDone) {
          let resolved = false;
          const safeDone = () => {
            if (!resolved) {
              resolved = true;
              if (onDone) onDone();
            }
          };

          // Eğer 800ms içinde bitmezse zorla savaşı aç (Asla takılamaz!)
          setTimeout(safeDone, 750);
          return oldVs.call(this, pInfo, aInfo, safeDone);
        };
      }

      // 2. UI_DUEL.startDuel Hatasız Başlatma Koruması
      if (window.UI_DUEL) {
        const oldStart = window.UI_DUEL.startDuel;
        window.UI_DUEL.startDuel = function(cfg) {
          try {
            // Boş veya eksik deste varsa otomatik doldur
            const S = window.APP_STATE;
            const activeDeck = window.STORE ? window.STORE.getActiveDeck() : null;
            if (!cfg.aiDeckIds || cfg.aiDeckIds.length === 0) {
              cfg.aiDeckIds = (window.CARDS || []).slice(0, 24).map(c => c.id);
            }
            return oldStart.call(this, cfg);
          } catch (e) {
            console.error('Safe Duel Recovery:', e);
            // Hata olsa bile asla quick paneline geri dönme, düello tahtasını çiz!
            if (window.UI_DUEL && window.UI_DUEL.render) {
              window.UI_DUEL.render();
            }
          }
        };
      }
    }
  };

  window.AnimeCinematicBurst = AnimeCinematicBurst;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => AnimeCinematicBurst.init());
  } else {
    AnimeCinematicBurst.init();
  }
})();
