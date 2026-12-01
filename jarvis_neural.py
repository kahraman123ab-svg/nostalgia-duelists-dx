#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
==============================================================================
JARVIS / NEURAL TERMINAL ASSISTANT (ADVANCED REASONING EDITION)
Gerçek LLM API / Gelişmiş NLP Çıkarım Motoru + Dinamik Araç Çağırma (Function Calling)
==============================================================================
"""

import os
import sys
import time
import json
import datetime
import subprocess
import urllib.request
import re

SD_CARD = "/storage/emulated/0"
DOWNLOADS = os.path.join(SD_CARD, "Download")
DCIM = os.path.join(SD_CARD, "DCIM")
CONFIG_FILE = os.path.expanduser("~/jarvis_config.json")
MEMORY_FILE = os.path.expanduser("~/jarvis_memory.json")

# Renkler
CY = "\033[1;36m"
MG = "\033[1;35m"
GR = "\033[1;32m"
YL = "\033[1;33m"
RD = "\033[1;31m"
BOLD = "\033[1m"
RS = "\033[0m"

# -----------------------------------------------------------------------------
# YAPILANDIRMA VE HAFIZA
# -----------------------------------------------------------------------------
def load_config():
    if os.path.exists(CONFIG_FILE):
        try:
            with open(CONFIG_FILE, "r") as f:
                return json.load(f)
        except Exception:
            pass
    return {"api_key": "", "model": "llama-3.1-8b-instant"}

def save_config(cfg):
    with open(CONFIG_FILE, "w") as f:
        json.dump(cfg, f, indent=2)

def load_memory():
    if os.path.exists(MEMORY_FILE):
        try:
            with open(MEMORY_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            pass
    return {
        "user_name": "Komutan",
        "notes": [],
        "personality": "Analitik, stratejik ve derin zeka",
        "history": []
    }

def save_memory(mem):
    with open(MEMORY_FILE, "w", encoding="utf-8") as f:
        json.dump(mem, f, ensure_ascii=False, indent=2)

def ask_confirm(prompt_text):
    print(f"\n{YL}⚠️  GÜVENLİK PROTOKOLÜ: {prompt_text}{RS}")
    ans = input(f"{BOLD}Bu işlemi onaylıyor musun? (e/h): {RS}").strip().lower()
    return ans in ['e', 'evet', 'y', 'yes']

# -----------------------------------------------------------------------------
# GELİŞMİŞ SİSTEM ARAÇLARI (TOOLS)
# -----------------------------------------------------------------------------
def tool_deep_search(query):
    """Telefon genelinde akıllı derin arama."""
    cmd = f"find {SD_CARD} -iname '*{query}*' 2>/dev/null | grep -v '/Android/data' | grep -v '/Android/obb' | head -n 10"
    res = subprocess.run(cmd, shell=True, capture_output=True, text=True).stdout.strip()
    return res if res else f"'{query}' için hiçbir dosya bulunamadı."

def tool_storage_telemetry():
    """Detaylı depolama ve büyük dosya analizi."""
    df_out = subprocess.run(["df", "-h", SD_CARD], capture_output=True, text=True).stdout.strip()
    cmd_top = f"find {DOWNLOADS} -type f -exec ls -lh {{}} + 2>/dev/null | sort -k 5 -hr | head -n 5"
    top_files = subprocess.run(cmd_top, shell=True, capture_output=True, text=True).stdout.strip()
    return f"Disk Durumu:\n{df_out}\n\nEn Büyük İndirmeler:\n{top_files}"

def tool_trash_clean():
    """Çöp ve geçici dosyaları tarar ve onay sorar."""
    cmd = f"find {DOWNLOADS} -type f \\( -name '*.tmp' -o -name '*.log' -o -name '*.crdownload' \\)"
    trash = subprocess.run(cmd, shell=True, capture_output=True, text=True).stdout.strip().splitlines()
    if not trash:
        return "Depolama temiz, silinecek geçici çöp yok."
    if ask_confirm(f"{len(trash)} adet geçici dosya silinsin mi?"):
        subprocess.run(f"find {DOWNLOADS} -type f \\( -name '*.tmp' -o -name '*.log' -o -name '*.crdownload' \\) -delete", shell=True)
        return f"{len(trash)} adet çöp dosya temizlendi."
    return "Temizlik işlemi iptal edildi."

def tool_system_diagnostics():
    """İşlemci yükü, bellek ve pil durumunu tek raporda birleştirir."""
    diag = []
    # Pil
    try:
        with open("/sys/class/power_supply/battery/capacity", "r") as f:
            diag.append(f"🔋 Pil: %{f.read().strip()}")
    except Exception:
        diag.append("🔋 Pil: Bilinmiyor")
    # CPU
    try:
        with open("/proc/loadavg", "r") as f:
            diag.append(f"⚙️ CPU Yükü: {f.read().strip().split()[0]}")
    except Exception:
        pass
    # RAM
    try:
        res = subprocess.run(["free", "-m"], capture_output=True, text=True).stdout.splitlines()
        if len(res) >= 2:
            diag.append(f"🧠 RAM: {res[1]}")
    except Exception:
        pass
    return " | ".join(diag)

def tool_save_note(note_text, mem):
    mem["notes"].append({"time": str(datetime.datetime.now()), "text": note_text})
    save_memory(mem)
    return f"Hafızaya mühürlendi: '{note_text}'"

def tool_list_notes(mem):
    if not mem["notes"]:
        return "Kayıtlı not bulunmuyor."
    out = "Kayıtlı Notlar:\n"
    for idx, n in enumerate(mem["notes"], 1):
        out += f"  [{idx}] ({n['time'][:16]}): {n['text']}\n"
    return out

# -----------------------------------------------------------------------------
# DOĞAL DİL BEYNİ: LLM API VEYA GELİŞMİŞ SEMANTİK ÇIKARIM
# -----------------------------------------------------------------------------
SYSTEM_INSTRUCTIONS = """
Sen kullanıcının Oppo A38 telefonundaki 'JARVIS' adlı üst düzey yapay zeka asistanısın.
Kullanıcının üslubu vizyoner, derin ve doğrudan sonuç odaklıdır.
Sen basit bir 'if-else botu' değilsin. Kullanıcının ne demek istediğini derinlemesine anla, 
sistemi kontrol et ve ona bir bilim insanı / taktiksel kurmay gibi doyurucu, akıllı cevaplar ver.

Eğer sistem işlemi gerekiyorsa şu etiketleri kullan:
[SEARCH: kelime] -> Dosya arar
[STORAGE] -> Depolama telemetrisi alır
[CLEAN] -> Çöp temizler
[DIAG] -> Donanım/Pil kontrolü yapar
[NOTE: metin] -> Not kaydeder
[LIST_NOTES] -> Notları listeler
"""

def execute_agent_plan(text, mem, config):
    """LLM bağlıysa gerçek yapay zeka API'si ile; değilse gelişmiş semantik kurallarla çalışır."""
    api_key = config.get("api_key")
    
    if api_key:
        # Gerçek LLM API Çağrısı (Groq / OpenRouter / OpenAI standardı)
        try:
            url = "https://api.groq.com/openai/v1/chat/completions"
            headers = {"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"}
            payload = {
                "model": config.get("model", "llama-3.1-8b-instant"),
                "messages": [
                    {"role": "system", "content": SYSTEM_INSTRUCTIONS},
                    {"role": "user", "content": text}
                ],
                "temperature": 0.6
            }
            req = urllib.request.Request(url, json.dumps(payload).encode('utf-8'), headers=headers)
            with urllib.request.urlopen(req, timeout=12) as response:
                res_data = json.loads(response.read().decode('utf-8'))
                raw_reply = res_data["choices"][0]["message"]["content"]
                return handle_embedded_tools(raw_reply, mem)
        except Exception as e:
            print(f"{RD}API Hatası ({e}), gelişmiş yerel motora geçiliyor...{RS}")

    # Gelişmiş Yerel Semantik Motor
    return local_semantic_engine(text, mem)

def handle_embedded_tools(reply, mem):
    # Modelin ürettiği araç etiketlerini yakala ve çalıştır
    if "[STORAGE]" in reply:
        tool_res = tool_storage_telemetry()
        reply = reply.replace("[STORAGE]", f"\n{CY}{tool_res}{RS}\n")
    if "[CLEAN]" in reply:
        tool_res = tool_trash_clean()
        reply = reply.replace("[CLEAN]", f"\n{GR}{tool_res}{RS}\n")
    if "[DIAG]" in reply:
        tool_res = tool_system_diagnostics()
        reply = reply.replace("[DIAG]", f"\n{MG}{tool_res}{RS}\n")
    if "[LIST_NOTES]" in reply:
        tool_res = tool_list_notes(mem)
        reply = reply.replace("[LIST_NOTES]", f"\n{tool_res}\n")
        
    m_search = re.search(r'\[SEARCH:\s*(.*?)\]', reply)
    if m_search:
        s_res = tool_deep_search(m_search.group(1))
        reply = reply.replace(m_search.group(0), f"\n{CY}{s_res}{RS}\n")
        
    m_note = re.search(r'\[NOTE:\s*(.*?)\]', reply)
    if m_note:
        n_res = tool_save_note(m_note.group(1), mem)
        reply = reply.replace(m_note.group(0), f"\n{GR}{n_res}{RS}\n")
        
    return reply

def local_semantic_engine(text, mem):
    t = text.lower().strip()
    
    # 1. Stratejik Sohbet / Kimlik
    if any(k in t for k in ["kimsin", "ne yapabilirsin", "vizyon", "yetenek"]):
        return (f"Ben {mem['user_name']}'ın telefonunda çalışan Jarvis seviyesi yerel kontrol çekirdeğiyim. "
                "Dosyaların derinliğini tarayabilir, çöp entropisini yok edebilir, sistem telemetrisini "
                "izleyebilir ve seninle stratejik seviyede konuşabilirim. İstersen ücretsiz bir API anahtarı girerek "
                "beni doğrudan Llama-3.1 süper zekasına da bağlayabilirsin ('api ayarla' yazman yeterli).")

    # 2. Sistem & Donanım Teşhisi
    if any(k in t for k in ["durum", "sistem", "teşhis", "donanım", "nasıl gidiyor"]):
        diag = tool_system_diagnostics()
        storage = tool_storage_telemetry()
        return f"Sistem Teşhis Raporu:\n{diag}\n\n{storage}"

    # 3. Akıllı Arama
    if any(k in t for k in ["ara", "bul", "nerede", "klasör", "dosya"]):
        q = re.sub(r'(ara|bul|nerede|klasörde|dosyası|dosyasını|tara)', '', t).strip()
        if not q: q = "download"
        res = tool_deep_search(q)
        return f"Hedef arandı: '{q}'\n{res}"

    # 4. Çöp & Temizlik
    if any(k in t for k in ["temizle", "çöp", "boşalt", "ferahlat", "süpür"]):
        return tool_trash_clean()

    # 5. Not Alma / Hafıza
    if "not" in t:
        if any(k in t for k in ["göster", "listele", "neler var"]):
            return tool_list_notes(mem)
        note_body = re.sub(r'(bunu|şunu|not|et|al|kaydet|yaz|:)', '', text, flags=re.IGNORECASE).strip()
        if note_body:
            return tool_save_note(note_body, mem)

    return (f"Anlaşıldı {mem['user_name']}. İlettiğin girdiyi analiz ettim. "
            f"Telefonda doğrudan eyleme geçmemi istersen dosya aratabilir, telemetri raporu çıkartabilir "
            f"veya temizlik yaptırabilirsin. Tam serbest zeka için 'api ayarla' diyebilirsin.")

# -----------------------------------------------------------------------------
# ANA ÇALIŞMA DÖNGÜSÜ
# -----------------------------------------------------------------------------
def main():
    mem = load_memory()
    config = load_config()
    
    os.system("clear")
    print(f"{CY}======================================================================{RS}")
    print(f"{MG}{BOLD}   🧠  JARVIS NEURAL CORE — GELİŞMİŞ SİSTEM & ZEKA KONSOLU (v2.0)     {RS}")
    print(f"{CY}======================================================================{RS}")
    
    mode = "Llama-3.1 Bulut Zekası" if config.get("api_key") else "Gelişmiş Yerel Çıkarım Motoru"
    print(f"{GR}Aktif Motor: {BOLD}{mode}{RS}")
    print(f"{YL}İpucu: 'api ayarla' yazarak ücretsiz Groq/Llama API anahtarı bağlayabilirsin.{RS}\n")
    
    print(f"{MG}🤖 JARVIS:{RS} Sistem hazır {mem['user_name']}. Emrinizdeyim.")
    
    while True:
        try:
            u_input = input(f"\n{CY}🗣️  {mem['user_name']}:{RS} ").strip()
            if not u_input:
                continue
            if u_input.lower() in ['q', 'çıkış', 'kapat', 'exit']:
                print(f"\n{MG}🤖 JARVIS:{RS} Güvenli mod aktif. Görüşmek üzere!")
                break
                
            # API Ayarlama Kestirmesi
            if "api ayarla" in u_input.lower():
                print(f"\n{YL}Groq API anahtarı ücretsizdir (console.groq.com adresinden 5 saniyede alınır).{RS}")
                k = input("Groq API Key yapıştır (İptal için boş bırak): ").strip()
                if k:
                    config["api_key"] = k
                    save_config(config)
                    print(f"{GREEN}✅ API kaydedildi! Artık tam Llama-3.1 zekası devrede.{RESET}")
                continue
                
            # Düşünme & Çalıştırma
            reply = execute_agent_plan(u_input, mem, config)
            print(f"\n{MG}🤖 JARVIS:{RS} {reply}")
            save_memory(mem)
            
        except KeyboardInterrupt:
            print("\nAsistan duraklatıldı.")
            break

if __name__ == "__main__":
    main()
