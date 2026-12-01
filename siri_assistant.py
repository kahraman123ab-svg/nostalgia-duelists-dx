#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
==============================================================================
JARVIS / SIRI TERMINAL AI ASSISTANT (Termux Python Core)
Doğal dil anlayan, sistemle konuşan, her şeyi yazılı yöneten Kişisel Asistan.
Her kritik sistem eyleminde KULLANICI ONAYI şarttır.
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
MEMORY_FILE = os.path.expanduser("~/siri_memory.json")

# Renkler
CY = "\033[1;36m"
MG = "\033[1;35m"
GR = "\033[1;32m"
YL = "\033[1;33m"
RD = "\033[1;31m"
BOLD = "\033[1m"
RS = "\033[0m"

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
        "reminders": [],
        "chat_history": []
    }

def save_memory(mem):
    try:
        with open(MEMORY_FILE, "w", encoding="utf-8") as f:
            json.dump(mem, f, ensure_ascii=False, indent=2)
    except Exception:
        pass

def speak_out(text):
    """Eğer termux-api varsa seslendirir, yoksa sadece ekrana basar."""
    subprocess.run(["termux-tts-speak", text], capture_output=True)

def ask_confirm(prompt_text):
    print(f"\n{YL}⚠️  GÜVENLİK PROTOKOLÜ: {prompt_text}{RS}")
    ans = input(f"{BOLD}Onaylıyor musun? (e/h): {RS}").strip().lower()
    return ans in ['e', 'evet', 'y', 'yes']

# -----------------------------------------------------------------------------
# ASİSTAN BECERİLERİ (SIRI TOOLS)
# -----------------------------------------------------------------------------
def skill_weather(city="Istanbul"):
    try:
        url = f"https://wttr.in/{city}?format=%C+%t+Nem:%h+Ruzgar:%w"
        req = urllib.request.Request(url, headers={'User-Agent': 'curl/7.68.0'})
        with urllib.request.urlopen(req, timeout=4) as r:
            w = r.read().decode('utf-8').strip()
            return f"🌤️ {city.capitalize()} Hava Durumu: {w}"
    except Exception:
        return "Hava durumu servisine şu an ulaşılamıyor (İnternet bağlantınızı kontrol edin)."

def skill_battery():
    try:
        out = subprocess.run(["termux-battery-status"], capture_output=True, text=True).stdout
        if out:
            data = json.loads(out)
            pct = data.get("percentage", "??")
            status = data.get("status", "Bilinmiyor")
            temp = data.get("temperature", "??")
            return f"🔋 Pil Seviyesi: %{pct} | Durum: {status} | Sıcaklık: {temp}°C"
    except Exception:
        pass
    # Alternatif linux okuma
    try:
        with open("/sys/class/power_supply/battery/capacity", "r") as f:
            pct = f.read().strip()
            return f"🔋 Pil Seviyesi: %{pct}"
    except Exception:
        return "Pil bilgisi alınamadı (Termux:API izni gerekebilir)."

def skill_storage():
    try:
        res = subprocess.run(["df", "-h", SD_CARD], capture_output=True, text=True).stdout
        lines = res.strip().splitlines()
        if len(lines) >= 2:
            parts = lines[1].split()
            return f"💾 Toplam Hafıza: {parts[1]} | Kullanılan: {parts[2]} | Boş Alan: {parts[3]} (%{parts[4]} dolu)"
    except Exception:
        pass
    return "Depolama durumu okunamadı."

def skill_search_files(keyword):
    print(f"{CY}🔎 Telefon taranıyor: '{keyword}'...{RS}")
    cmd = f"find {SD_CARD} -iname '*{keyword}*' 2>/dev/null | grep -v '/Android/data' | grep -v '/Android/obb' | head -n 8"
    res = subprocess.run(cmd, shell=True, capture_output=True, text=True).stdout.strip()
    if res:
        out = "Bulunan Dosyalar:\n"
        for line in res.splitlines():
            out += f"  📁 {line}\n"
        return out
    return f"'{keyword}' ile eşleşen bir dosya bulunamadı."

def skill_open_app_intent(app_keyword):
    """WhatsApp, YouTube, Kamera gibi uygulamaları açar."""
    apps = {
        "whatsapp": "com.whatsapp",
        "youtube": "com.google.android.youtube",
        "chrome": "com.android.chrome",
        "galeri": "com.coloros.gallery3d",
        "kamera": "com.oppo.camera",
        "ayarlar": "com.android.settings"
    }
    pkg = None
    for k, v in apps.items():
        if k in app_keyword.lower():
            pkg = v
            break
            
    if pkg:
        if ask_confirm(f"{app_keyword.capitalize()} uygulaması açılsın mı?"):
            cmd = f"monkey -p {pkg} -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1"
            subprocess.run(cmd, shell=True)
            return f"🚀 {app_keyword.capitalize()} başlatıldı."
        return "Uygulama açma iptal edildi."
    else:
        return f"'{app_keyword}' için sistem paket adı eşleşmedi."

def skill_clean_trash():
    cmd = f"find {DOWNLOADS} -type f \\( -name '*.tmp' -o -name '*.log' -o -name '*.crdownload' \\)"
    trash = subprocess.run(cmd, shell=True, capture_output=True, text=True).stdout.strip().splitlines()
    if not trash:
        return "✨ Telefon tertemiz! Silinecek gereksiz çöp bulunamadı."
    
    if ask_confirm(f"İndirilenler klasöründeki {len(trash)} adet geçici çöp dosya silinsin mi?"):
        subprocess.run(f"find {DOWNLOADS} -type f \\( -name '*.tmp' -o -name '*.log' -o -name '*.crdownload' \\) -delete", shell=True)
        return f"✅ {len(trash)} adet geçici dosya temizlendi, hafıza ferahlatıldı."
    return "Temizlik işlemi iptal edildi."

# -----------------------------------------------------------------------------
# DOĞAL DİL ANLAMA BEYNİ (SIRI NLP REASONING)
# -----------------------------------------------------------------------------
def process_siri_command(text, mem):
    t = text.lower().strip()
    mem["chat_history"].append({"t": str(datetime.datetime.now()), "q": text})
    
    # 1. Selamlaşma / Hal Hatır
    if any(k in t for k in ["merhaba", "selam", "nasılsın", "naber", "hey siri", "hey asistan"]):
        return f"Merhaba {mem['user_name']}! Seni dinliyorum. Bugün telefonunda ne yapmamı istersin?"

    # 2. İsim Değiştirme ("Bana X de")
    m_name = re.search(r'bana\s+([a-zA-ZçğıöşüÇĞİÖŞÜ]+)\s+de', t)
    if m_name:
        new_n = m_name.group(1).capitalize()
        mem["user_name"] = new_n
        save_memory(mem)
        return f"Anlaşıldı! Bundan sonra sana '{new_n}' diye hitap edeceğim."

    # 3. Saat ve Tarih
    if any(k in t for k in ["saat kaç", "tarih ne", "hangi gündeyiz", "zaman"]):
        now = datetime.datetime.now()
        days = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"]
        return f"🕒 Şu an saat {now.strftime('%H:%M')} | {now.strftime('%d.%m.%Y')} {days[now.weekday()]}"

    # 4. Hava Durumu
    if "hava" in t:
        words = t.split()
        city = "Istanbul"
        for w in words:
            if w not in ["hava", "nasıl", "durumu", "bugün", "kaç", "derece"]:
                city = w
                break
        return skill_weather(city)

    # 5. Pil / Şarj
    if any(k in t for k in ["şarj", "pil", "batarya"]):
        return skill_battery()

    # 6. Hafıza / Depolama
    if any(k in t for k in ["hafıza", "depolama", "yer var mı", "disk", "boş yer"]):
        return skill_storage()

    # 7. Çöp / Temizlik
    if any(k in t for k in ["temizle", "çöp", "önbellek", "artıkları sil"]):
        return skill_clean_trash()

    # 8. Not Alma ("Şunu not et: ...")
    if "not et" in t or "not al" in t:
        note = re.sub(r'(bunu|şunu|not|et|al|:|yaz)', '', text, flags=re.IGNORECASE).strip()
        if note:
            mem["notes"].append({"time": str(datetime.datetime.now()), "text": note})
            save_memory(mem)
            return f"📝 Not aldım: '{note}'"
        return "Neyi not almamı istersin?"

    # 9. Notları Göster
    if any(k in t for k in ["notlarım", "notları göster", "neler not aldım"]):
        if not mem["notes"]:
            return "Kayıtlı hiç notun yok."
        out = "📋 Kayıtlı Notların:\n"
        for idx, n in enumerate(mem["notes"], 1):
            out += f"  {idx}. {n['text']}\n"
        return out

    # 10. Uygulama Açma ("WhatsApp'ı aç", "YouTube aç")
    if "aç" in t or "başlat" in t:
        for app in ["whatsapp", "youtube", "chrome", "galeri", "kamera", "ayarlar"]:
            if app in t:
                return skill_open_app_intent(app)

    # 11. Dosya Arama ("... nerede", "... dosyasını bul")
    if any(k in t for k in ["nerede", "bul", "dosyası", "nerede kayıtlı"]):
        query = re.sub(r'(nerede|bul|dosyası|dosyasını|klasörde|nerede kayıtlı)', '', t).strip()
        if query:
            return skill_search_files(query)
        return "Hangi dosyayı aramamı istersin?"

    # 12. Genel Sohbet ve Zeka
    return f"Seni dinliyorum {mem['user_name']}. Bana 'hava durumu nasıl', 'şarjım ne kadar', 'hafıza durumu', 'not et: yarın sınav var', 'WhatsApp aç' veya 'çöpleri temizle' diyebilirsin."

# -----------------------------------------------------------------------------
# ANA SIRI DÖNGÜSÜ
# -----------------------------------------------------------------------------
def main():
    mem = load_memory()
    os.system("clear")
    print(f"{CY}======================================================================{RS}")
    print(f"{MG}{BOLD}   🎙️  SIRI / JARVIS TERMINAL ASİSTANI (OPPO A38 YAZILI YAPAY ZEKA)   {RS}")
    print(f"{CY}======================================================================{RS}")
    print(f"{GR}Asistan aktif! Doğrudan konuşur gibi yazabilirsin. (Çıkış için 'q'){RS}\n")
    
    greeting = f"Merhaba {mem['user_name']}, ben kişisel asistanın. Nasıl yardımcı olabilirim?"
    print(f"{MG}🤖 Asistan:{RS} {greeting}")
    speak_out(greeting)
    
    while True:
        try:
            user_msg = input(f"\n{YL}🗣️  Sen:{RS} ").strip()
            if not user_msg:
                continue
            if user_msg.lower() in ['q', 'çıkış', 'kapat', 'exit']:
                bye = f"Görüşmek üzere {mem['user_name']}, iyi günler!"
                print(f"\n{MG}🤖 Asistan:{RS} {bye}")
                speak_out(bye)
                break
                
            reply = process_siri_command(user_msg, mem)
            print(f"\n{MG}🤖 Asistan:{RS} {reply}")
            save_memory(mem)
            
        except KeyboardInterrupt:
            print("\nAsistan duraklatıldı.")
            break

if __name__ == "__main__":
    main()
EOF
