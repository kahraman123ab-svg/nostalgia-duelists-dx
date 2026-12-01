// ============================================================================
// NOSTALGIA DUELISTS DX — ANIME TRIAD BATTLE ENGINE
// TORIKO, ONE PIECE, FOOD WARS (SHOKUGEKI NO SOUMA) REVISED CANON RULES
// ============================================================================

(function() {
  window.ANIME_TRIAD = {
    // 1. TORIKO GOURMET CANON RULES
    toriko: {
      onAttack: function(attacker, defender, duel) {
        if (!attacker || !attacker.card) return;
        const name = (attacker.card.name || '').toLowerCase();
        
        // 50-Ren Kugi Punch: Destroys and feeds (heals player, hits opponent life)
        if (name.includes('kugi punch') || name.includes('çivi yumruğu')) {
          if (duel && duel.sides) {
            const oppSide = duel.activeSide === 'player' ? 'ai' : 'player';
            duel.sides[oppSide].hp = Math.max(0, duel.sides[oppSide].hp - 1);
            duel.sides[duel.activeSide].hp = Math.min(5, duel.sides[duel.activeSide].hp + 1);
            if (window.RENDERER && window.RENDERER.fx) {
              window.RENDERER.fx.spawnBurst({ x: window.innerWidth/2, y: window.innerHeight/2 }, '#f59e0b', 25);
            }
          }
        }
        
        // Sunny Super Spatula: Reflector
        if (name.includes('spatula')) {
          attacker.atk = (attacker.atk || 3000) + 1500;
        }

        // Zebra Voice Missile: Shatters passives
        if (name.includes('voice missile') || name.includes('zebra')) {
          if (defender) defender.shield = 0;
        }
      },
      
      onSummon: function(unit, duel) {
        if (!unit || !unit.card) return;
        const name = (unit.card.name || '').toLowerCase();
        
        // Battle Wolf (Guinness): Sniff & Intimidate (Bounces opponent strongest)
        if (name.includes('wolf') || name.includes('guinness')) {
          const oppSide = duel.activeSide === 'player' ? 'ai' : 'player';
          const oppBoard = duel.sides[oppSide].board;
          let maxIdx = -1, maxAtk = -1;
          for (let i = 0; i < 3; i++) {
            if (oppBoard[i] && oppBoard[i].atk > maxAtk) {
              maxAtk = oppBoard[i].atk;
              maxIdx = i;
            }
          }
          if (maxIdx !== -1) {
            // Return to hand
            const bounced = oppBoard[maxIdx];
            oppBoard[maxIdx] = null;
            if (duel.sides[oppSide].hand) duel.sides[oppSide].hand.push(bounced);
          }
        }
      }
    },

    // 2. FOOD WARS (SHOKUGEKI NO SOUMA) CANON RULES
    foodWars: {
      onAttack: function(attacker, defender, duel) {
        if (!attacker || !attacker.card) return;
        const name = (attacker.card.name || '').toLowerCase();
        
        // Piercing Flavor Explosion (Trample)
        if (defender && attacker.atk > defender.hp) {
          const overkill = attacker.atk - defender.hp;
          if (overkill >= 2000 && duel && duel.sides) {
            const oppSide = duel.activeSide === 'player' ? 'ai' : 'player';
            duel.sides[oppSide].hp = Math.max(0, duel.sides[oppSide].hp - 1);
          }
        }

        // Kurokiba Bandana Berserker
        if (name.includes('kurokiba') || name.includes('berserker')) {
          attacker.atk = (attacker.atk || 3000) + 3000;
          attacker.hp = 1000; // Glass cannon
        }

        // Takumi Aldini Dual Strike
        if (name.includes('aldini') || name.includes('mezzaluna')) {
          attacker.maxAttacks = 2;
        }
      },

      onSummon: function(unit, duel) {
        if (!unit || !unit.card) return;
        const name = (unit.card.name || '').toLowerCase();
        
        // Erina Nakiri God Tongue: Destroy weak units (<3000 BP)
        if (name.includes('erina') || name.includes('god tongue')) {
          const oppSide = duel.activeSide === 'player' ? 'ai' : 'player';
          const oppBoard = duel.sides[oppSide].board;
          for (let i = 0; i < 3; i++) {
            if (oppBoard[i] && oppBoard[i].atk < 3000) {
              oppBoard[i] = null; // Discarded
            }
          }
        }
      }
    },

    // 3. ONE PIECE CANON RULES
    onePiece: {
      onAttack: function(attacker, defender, duel) {
        if (!attacker || !attacker.card) return;
        const name = (attacker.card.name || '').toLowerCase();

        // Whitebeard Gura Gura Quake: Earthshaking 4000 damage
        if (name.includes('whitebeard') || name.includes('gura gura') || name.includes('beyazsakal')) {
          if (duel && duel.sides) {
            ['player', 'ai'].forEach(side => {
              duel.sides[side].board.forEach(u => {
                if (u && u !== attacker) u.hp = Math.max(500, (u.hp || 3000) - 2000);
              });
            });
          }
        }

        // Zoro Santoryu: Strikes all enemy lanes
        if (name.includes('zoro') || name.includes('santoryu') || name.includes('asura')) {
          const oppSide = duel.activeSide === 'player' ? 'ai' : 'player';
          duel.sides[oppSide].board.forEach(u => {
            if (u) u.hp = Math.max(0, (u.hp || 3000) - 2000);
          });
        }

        // Sanji Diable/Ifrit Jambe: Burn damage
        if (name.includes('sanji') || name.includes('diable jambe')) {
          if (defender) defender.hp = Math.max(0, (defender.hp || 2000) - 2500);
        }

        // Luffy Gear 5 Nika: Reflect
        if (name.includes('gear fifth') || name.includes('nika')) {
          attacker.atk = (attacker.atk || 4000) + 2500;
        }
      },

      onSummon: function(unit, duel) {
        if (!unit || !unit.card) return;
        const name = (unit.card.name || '').toLowerCase();

        // Haoshoku Haki (Conqueror): Faints 1-2 core units
        if (name.includes('haoshoku') || name.includes('conqueror') || name.includes('haki')) {
          const oppSide = duel.activeSide === 'player' ? 'ai' : 'player';
          const oppBoard = duel.sides[oppSide].board;
          for (let i = 0; i < 3; i++) {
            if (oppBoard[i] && (oppBoard[i].card.cost || 2) <= 2) {
              oppBoard[i] = null;
            }
          }
        }
      }
    },

    // Dispatcher
    dispatchSummon: function(unit, duel) {
      if (!unit || !unit.card) return;
      this.toriko.onSummon(unit, duel);
      this.foodWars.onSummon(unit, duel);
      this.onePiece.onSummon(unit, duel);
    },

    dispatchAttack: function(attacker, defender, duel) {
      if (!attacker) return;
      this.toriko.onAttack(attacker, defender, duel);
      this.foodWars.onAttack(attacker, defender, duel);
      this.onePiece.onAttack(attacker, defender, duel);
    }
  };

  console.log("Anime Triad Battle Engine (Toriko, One Piece, Food Wars) Loaded & Active!");
})();
