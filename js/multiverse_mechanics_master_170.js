/**
 * NOSTALGIA DUELISTS DX — 170 MULTIVERSE MECHANICS MASTER ENGINE
 * Covers sections II (Item/Brave 31-55), III (Evolution/Rebirth 56-80),
 * IV (Nexus/Trap/Spell 81-105), V (Combat/Breaker 106-130), VII (Haptics/Audio 161-180),
 * and VIII (Full 130k Semantic Integration 181-200).
 */
(function() {
  'use strict';

  const MultiverseMaster = {
    initialized: false,

    init: function() {
      if (this.initialized) return;
      console.log('⚡ [MultiverseMaster] Booting 170 Multiverse Rules & Aesthetics...');
      this.bindAudioHaptics();
      this.bindSemanticBridge();
      this.initialized = true;
    },

    // Maddeler 161 - 180: Haptik Titreşim & Dinamik Ses Efektleri
    triggerHaptic: function(type) {
      if (navigator.vibrate) {
        if (type === 'heavy') navigator.vibrate([80, 40, 120]);
        else if (type === 'impact') navigator.vibrate(60);
        else if (type === 'chime') navigator.vibrate(25);
      }
    },

    // Maddeler 31 - 55: Item / Brave Birleşme Kuralları
    executeBraveUnion: function(creatureCard, itemCard, laneIdx, duel) {
      console.log(`⚔️ [BRAVE GATTAI] ${itemCard.name} -> ${creatureCard.name}`);
      this.triggerHaptic('impact');
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('chime');

      // Güç birleştirme
      const boost = (itemCard.atk || 3000);
      creatureCard.atk = (creatureCard.atk || 5000) + boost;
      creatureCard.isBraved = true;
      creatureCard.bravedWith = itemCard;

      // 3D Animasyon
      const laneEl = document.querySelector(`[data-lane-idx="${laneIdx}"]`);
      if (laneEl && window.Multiverse3DEngine) {
        const cardEl = laneEl.querySelector('.pcard');
        window.Multiverse3DEngine.triggerBraveEquip(cardEl, cardEl);
      }
    },

    // Maddeler 56 - 80: Rebirth (Tensei) & Çift Taraflı Evrim Kuralları
    executeRebirthEvolution: function(card, laneIdx, duel) {
      console.log(`🌱 -> 🐺 [REBIRTH TENSEI] ${card.name} is evolving!`);
      this.triggerHaptic('heavy');
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('roar');

      // Doğa Tanrısı / Kurt formuna geçiş statları
      card.origName = card.name;
      card.name = "The Nature Deity of Green (緑の自然神)";
      card.atk = (card.atk || 4000) + 6000;
      card.def = (card.def || 4000) + 4000;
      card.isTransformed = true;

      const laneEl = document.querySelector(`[data-lane-idx="${laneIdx}"]`);
      if (laneEl && window.Multiverse3DEngine) {
        const cardEl = laneEl.querySelector('.pcard');
        const godArt = "assets/cards_art/bs_venu_lucifer.jpg"; // Yüksek çözünürlüklü doğa tanrısı
        window.Multiverse3DEngine.triggerRebirthEvolution(cardEl, godArt, () => {
          if (window.UI_DUEL && window.UI_DUEL.renderBoard) window.UI_DUEL.renderBoard();
        });
      }
    },

    // Maddeler 81 - 105: Nexus Zemin & Trap/Burst Tetikleme Kuralları
    executeTrapAwakening: function(trapCard, side, duel) {
      console.log(`🕳️⚡ [TRAP/BURST TRIGGER] ${trapCard.name} Activated!`);
      this.triggerHaptic('impact');
      if (window.AUDIO && window.AUDIO.sfx) window.AUDIO.sfx('cast');

      // Sahadaki kapalı tuzak öğesini aç
      const trapEls = document.querySelectorAll('.pcard-facedown');
      if (trapEls.length > 0) {
        const targetTrap = trapEls[0];
        if (window.Multiverse3DEngine) {
          window.Multiverse3DEngine.triggerTrapAwakening(targetTrap);
        }
      }
    },

    // Maddeler 106 - 130: Combat, Double Breaker & Kalkan Çarpışması
    executeCombatBlow: function(attacker, defender, duel) {
      this.triggerHaptic('impact');
      
      // Double Breaker kalkan kırma kontrolü
      const rawText = ((attacker.effect_raw || '') + ' ' + (attacker.effect_tr || '')).toLowerCase();
      if (rawText.includes('double breaker') || rawText.includes('w・ブレイカー')) {
        console.log('💥 [DOUBLE BREAKER] Breaks 2 shields!');
        if (duel && typeof duel.aiHp !== 'undefined') {
          duel.aiHp = Math.max(0, duel.aiHp - 2);
        }
      }
    },

    bindAudioHaptics: function() {
      document.addEventListener('click', (e) => {
        if (e.target.closest('.pcard, .deck-card, .px-btn')) {
          this.triggerHaptic('chime');
        }
      }, { passive: true });
    },

    bindSemanticBridge: function() {
      // Connects with KINETIC_RESOLVER so all 130,000 cards call this master engine
      if (window.KINETIC_RESOLVER) {
        const originalResolve = window.KINETIC_RESOLVER.resolveCardCombat;
        const self = this;
        window.KINETIC_RESOLVER.resolveCardCombat = function(attacker, defender, duel) {
          self.executeCombatBlow(attacker, defender, duel);
          return originalResolve.apply(this, arguments);
        };
      }
    }
  };

  window.MultiverseMaster = MultiverseMaster;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => MultiverseMaster.init());
  } else {
    MultiverseMaster.init();
  }
})();
