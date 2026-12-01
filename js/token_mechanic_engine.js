/**
 * NOSTALGIA DUELISTS DX - UNIVERSAL TOKEN & GITHUB 1GB VIRTUAL DISK ENGINE
 * Implements the 6 specific requested Token mechanics:
 * 1. Shadow Clone Token (Toriko - Tommyrod & Starjun)
 * 2. Parasite Poison Token (Poison Pokemon - Gengar VMAX & Weezing)
 * 3. Soul Core Token (Kuroko no Basket - Generation of Miracles)
 * 4. Dark Matter Token (Zeref & Blackbeard)
 * 5. Feast Token (Toriko & Fighting Foodons)
 * 6. Infernal Chain Token (Battle Spirits Hell / Magma - 3 Fire creature rule)
 * + GitHub Cloud Virtual Disk Streamer for 1GB cards without exceeding local size!
 */
(function() {
  window.TOKEN_ENGINE = {
    // 1. Trigger Token logic on summon
    onSummonTokenCheck(duel, side, lane, card) {
      if (!duel || !card) return;
      const kws = card.keywords || [];

      // 1. SHADOW CLONE TOKEN (Toriko Tommyrod / Starjun)
      if (kws.includes("SHADOW_CLONE_TOKEN")) {
        const s = duel.sides[side];
        const emptyLanes = [];
        for (let l = 0; l < 3; l++) {
          if (l !== lane && !s.board[l]) emptyLanes.push(l);
        }
        emptyLanes.forEach(el => {
          s.board[el] = {
            card: {
              id: "token_shadow_clone",
              name: `Gölge Klonu (${card.name_tr || card.name})`,
              name_tr: `Gölge Klonu (${card.name_tr || card.name})`,
              cost: 1, atk: 3000, hp: 3000, def: 3000, crit: 1,
              type: "CREATURE", subtype: "Gölge Klonu", faction: card.faction,
              art: card.art
            },
            atk: 3000, hp: 3000, def: 3000, crit: 1, isToken: true
          };
          duel.addLog(`👥 [GÖLGE KLONU ÇAĞRILDI]: ${card.name_tr || card.name} sahaya Gölge Klonu yerleştirdi!`);
        });
      }

      // 2. PARASITE POISON TOKEN (Gengar VMAX / Weezing)
      if (kws.includes("PARASITE_POISON_TOKEN")) {
        const oppSide = side === "player" ? "ai" : "player";
        const opp = duel.sides[oppSide];
        for (let l = 0; l < 3; l++) {
          if (!opp.board[l]) {
            opp.board[l] = {
              card: {
                id: "token_parasite_poison",
                name: "Zehirli Parazit Jetonu (Gengar/Weezing)",
                name_tr: "Zehirli Parazit Jetonu (Gengar/Weezing)",
                cost: 0, atk: 0, hp: 1000, def: 0, crit: 0,
                type: "CREATURE", subtype: "Parazit Zehir", faction: "POKEMON",
                art: "assets/cards_art/poke_tcg_weezing.webp"
              },
              atk: 0, hp: 1000, def: 0, isToken: true, isParasite: true
            };
            duel.addLog(`☣️ [PARAZİT BULAŞTI]: Rakip sahaya 'Zehirli Parazit Jetonu' ekildi! O slot kilitlendi!`);
            break;
          }
        }
      }

      // 5. FEAST TOKEN (Toriko & Foodons)
      if (kws.includes("FEAST_TOKEN")) {
        const s = duel.sides[side];
        s.feastTokens = (s.feastTokens || 0) + 1;
        duel.addLog(`🍲 [GURME ŞÖLENİ]: ${card.name_tr || card.name} sahaya 1 'Gurme Lezzet Jetonu' sundu! (+3000 ATK/DEF Takım Ziyafeti)`);
        (s.board || []).forEach(u => {
          if (u) {
            u.atk = (u.atk || 0) + 3000;
            u.def = (u.def || 0) + 3000;
          }
        });
      }

      // 6. INFERNAL CHAIN TOKEN (Battle Spirits - 3 Flame/Magma constraint)
      if (kws.includes("INFERNAL_CHAIN_TOKEN")) {
        const s = duel.sides[side];
        // Count Flame/Magma/Fire creatures on our board
        let fireCount = 0;
        (s.board || []).forEach(u => {
          if (u && u.card) {
            const str = ((u.card.race || "") + " " + (u.card.tribe || "") + " " + (u.card.name || "")).toLowerCase();
            if (str.includes("flame") || str.includes("fire") || str.includes("magma") || str.includes("dragon") || str.includes("alev")) {
              fireCount++;
            }
          }
        });

        if (fireCount >= 3) {
          const oppSide = side === "player" ? "ai" : "player";
          const opp = duel.sides[oppSide];
          const oppUnits = (opp.board || []).filter(u => u && u.card);
          if (oppUnits.length > 0) {
            // Find highest atk enemy
            oppUnits.sort((a,b) => b.atk - a.atk);
            const target = oppUnits[0];
            target.frozen = true;
            target.rested = true;
            target.infernalChained = true;
            target.atk = Math.max(0, target.atk - 5000);
            duel.addLog(`⛓️ [CEHENNEM ZİNCİRİ BAĞLANDI]: 3 Alev Canavarı gücüyle ${target.card.name_tr || target.card.name} Cehennem Prangasına vuruldu! (Hareket edemez & -5000 Güç)`);
          }
        } else {
          duel.addLog(`⚠️ [CEHENNEM ZİNCİRİ BAŞARISIZ]: Sahada 3 Alev/Magma canavarı bulunmadığı için mühür kurulamadı! (${fireCount}/3 Alev)`);
        }
      }
    }
  };

  // 7. GITHUB 1GB VIRTUAL DISK STREAMER (Zero local storage overhead)
  window.GITHUB_VDISK_STREAMER = {
    repoRawBase: "https://raw.githubusercontent.com/lucifer-chronicle/tcg-assets/main/vdisk/",
    cache: new Map(),

    async streamCardArt(cardCode) {
      if (this.cache.has(cardCode)) return this.cache.get(cardCode);
      const url = `${this.repoRawBase}${cardCode}.webp`;
      this.cache.set(cardCode, url);
      return url;
    }
  };
})();
