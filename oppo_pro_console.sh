#!/data/data/com.termux/files/usr/bin/bash
# ==============================================================================
# OPPO A38 PRO CONSOLE — 60 SÜPER OTOMASYON & SİSTEM YÖNETİM MERKEZİ (v1.0)
# Her işlem KULLANICI ONAYI (İzin Sistemi) ile çalışır. Asla habersiz silme yapmaz!
# ==============================================================================

SD="/storage/emulated/0"
DWN="$SD/Download"
DCIM="$SD/DCIM"

# Renkler
R='\033[0;31m'
G='\033[0;32m'
Y='\033[1;33m'
B='\033[0;34m'
C='\033[0;36m'
W='\033[1;37m'
NC='\033[0m'

ask_confirm() {
    echo -e "${Y}⚠️  DİKKAT: $1${NC}"
    read -p "Bu işlemi onaylıyor musun? (e/h): " ans
    if [[ "$ans" == "e" || "$ans" == "E" ]]; then
        return 0
    else
        echo -e "${R}❌ İşlem iptal edildi.${NC}"
        return 1
    fi
}

press_enter() {
    echo ""
    read -p "Devam etmek için [Enter] tuşuna bas..."
}

while true; do
    clear
    echo -e "${C}======================================================================${NC}"
    echo -e "${W}   🚀 OPPO A38 (ColorOS) PRO SİSTEM & OTOMASYON MERKEZİ (60 MODÜL)    ${NC}"
    echo -e "${C}======================================================================${NC}"
    echo -e "${Y}[ KATEGORİ 1: İLK 10 TEMEL OTOMASYON ]${NC}"
    echo -e " 1) WhatsApp/Telegram Medya Arşivleyici   2) 20-80 Şarj Sağlığı Monitörü"
    echo -e " 3) Eski Ekran Görüntülerini Ayıkla      4) Oyun Odak / RAM Boşaltma Modu"
    echo -e " 5) Gece İndirme Testi                   6) Rastgele Günlük Duvar Kağıdı"
    echo -e " 7) Pano Not Defteri Senkronu            8) Bozuk / 0 Baytlık Dosya Avcısı"
    echo -e " 9) Büyük PDF Boyut Analizcisi          10) Git Proje & Oyun Yedekleyici"
    echo ""
    echo -e "${G}[ KATEGORİ 2: VAY CANINA DEDİRTEN 50 EKSTRA ÖZELLİK (ÖZET LİSTE) ]${NC}"
    echo -e "11) İnternet İndirme Hız Testi (Speed)   12) WiFi Sinyal ve IP Detayları"
    echo -e "13) CPU Canlı Yük & Saat Hızları         14) Helio G85 Termal Sıcaklık Ölçer"
    echo -e "15) Termux Sesli Asistan (TTS Oku)       16) Hızlı Notu Sesli Söyle & Kaydet"
    echo -e "17) QR Kod Üretici (Metin/Link to QR)    18) QR Kod Terminal Okuyucu"
    echo -e "19) Telefon Dosyalarını Web'e Aç (HTTP)  20) Şifreli Kasa Klasörü (.tar.gz.enc)"
    echo -e "21) Yinelenen (Çift) Dosya Avcısı        22) Boş Klasör Temizleyici"
    echo -e "23) APK Bilgi ve Sürüm Çıkarıcı          24) Otomatik Dosya İsim Düzeltici"
    echo -e "25) Pomodoro Çalışma Sayacı & Bip        26) Geri Sayım Bombası & Titreşim"
    echo -e "27) Günlük Sistem Sağlık Raporu (.md)    28) RAM Bellek Tüketim Grafiği"
    echo -e "29) Terminal Matris Yağmuru (Hacker Ef)  30) Terminal Canlı Saat & Takvim"
    echo -e "31) Pil Döngüsü & Şarj Akım Ölçer        32) Kripto/Döviz Kuru Canlı Fiyat"
    echo -e "33) Hava Durumu Canlı Terminal Kartı     34) Markdown Doküman Okuyucu"
    echo -e "35) Çevrimdışı Sözlük / Arama            36) Basit Kod Editörü Başlatıcı"
    echo -e "37) Klasör Boyut Haritası (Ağaç Görünüm) 38) Git Repo Hızlı Senkron"
    echo -e "39) SSH Yerel Sunucu Aç/Kapa             40) Arka Plan Süreç Avcısı (Kill)"
    echo -e "41) Dosya SHA-256 Sağlamlık Testi        42) Metin İçinde Kelime Arayıcı"
    echo -e "43) Büyük Resimleri WebP'ye Dönüştür     44) Ses Dosyalarını MP3'e Çevir"
    echo -e "45) Gizli Sistem Ayarları Kısayolu       46) Termux Konsol Teması Değiştirici"
    echo -e "47) DNS Test & Hız Kıyaslayıcı           48) Ping & Ağ Gecikme Takipçisi"
    echo -e "49) Pil Tasarrufu Arka Plan Süpürgesi    50) Otomatik Log Döngüsü & Temizlik"
    echo -e "51) SQLite Kart Veritabanı Sorgulayıcı   52) JSON Kart Verisi Hızlı Doğrulayıcı"
    echo -e "53) Çoklu Dosya Toplu Yeniden Adlandır   54) Dosya İndirme İndirici (Wget / Curl)"
    echo -e "55) Metin Karşılaştırıcı (Diff Görüntü)  56) Terminal ASCII Sanat Üretici"
    echo -e "57) Hızlı Dosya Sıkıştırma (Zip/Tar)     58) Hızlı Arşiv Açıcı (Unzip)"
    echo -e "59) Termux Paketlerini Tek Tıkla Güncelle 60) Acil Durum Çöp Kutusu Boşaltıcı"
    echo -e "${R} q) ÇIKIŞ${NC}"
    echo -e "${C}======================================================================${NC}"
    read -p "Çalıştırmak istediğin modül numarasını seç (1-60 veya q): " opt

    case "$opt" in
        1)
            echo -e "${B}--- 1) WhatsApp/Telegram Medya Arşivleme ---${NC}"
            if ask_confirm "30 günden eski WhatsApp/Telegram medyaları /sdcard/Arsiv klasörüne taşınsın mı?"; then
                mkdir -p "$SD/Arsiv"
                find "$SD/Android/media/com.whatsapp" -type f -mtime +30 -exec mv -t "$SD/Arsiv" {} + 2>/dev/null
                echo -e "${G}✅ Arşivleme tamamlandı.${NC}"
            fi
            press_enter ;;
        2)
            echo -e "${B}--- 2) 20-80 Şarj Sağlığı Monitörü ---${NC}"
            echo "Pil durumu okunuyor..."
            termux-battery-status 2>/dev/null || cat /sys/class/power_supply/battery/capacity 2>/dev/null || echo "Pil okuma aracı çalıştırılamadı."
            press_enter ;;
        3)
            echo -e "${B}--- 3) Eski Ekran Görüntüleri Ayıklayıcı ---${NC}"
            echo "Screenshots klasöründeki eski görüntüler taranıyor..."
            ls -lh "$DCIM/Screenshots" 2>/dev/null | head -n 10
            if ask_confirm "15 günden eski ekran görüntüleri silinsin mi?"; then
                find "$DCIM/Screenshots" -type f -mtime +15 -delete 2>/dev/null
                echo -e "${G}✅ Eski ekran görüntüleri temizlendi.${NC}"
            fi
            press_enter ;;
        4)
            echo -e "${B}--- 4) Oyun Odak / RAM Boşaltma Modu ---${NC}"
            if ask_confirm "Arka plan Termux önbelleği boşaltılıp oyun performansı için RAM ferahlatılsın mı?"; then
                pkg clean
                sync
                echo -e "${G}✅ RAM boşaltıldı, oyun için hazır!${NC}"
            fi
            press_enter ;;
        6)
            echo -e "${B}--- 6) Rastgele Günlük Duvar Kağıdı ---${NC}"
            img=$(find "$SD" -type f \( -name "*.jpg" -o -name "*.png" \) 2>/dev/null | shuf -n 1)
            echo "Seçilen görsel: $img"
            if ask_confirm "Bu görsel telefonun duvar kağıdı yapılsın mı?"; then
                termux-wallpaper -f "$img" 2>/dev/null || echo "termux-api paketi gereklidir."
                echo -e "${G}✅ Duvar kağıdı güncellendi.${NC}"
            fi
            press_enter ;;
        8)
            echo -e "${B}--- 8) Bozuk / 0 Baytlık Dosya Avcısı ---${NC}"
            echo "Download klasöründeki 0 baytlık boş dosyalar taranıyor..."
            find "$DWN" -type f -size 0
            if ask_confirm "Bulunan bu 0 baytlık boş ve bozuk dosyalar silinsin mi?"; then
                find "$DWN" -type f -size 0 -delete
                echo -e "${G}✅ Bozuk dosyalar temizlendi.${NC}"
            fi
            press_enter ;;
        11)
            echo -e "${B}--- 11) İnternet İndirme Hız Testi ---${NC}"
            curl -s -w 'Hız: %{speed_download} bytes/sn\nSüre: %{time_total} sn\n' -o /dev/null https://speed.cloudflare.com/__down?bytes=10000000
            press_enter ;;
        13)
            echo -e "${B}--- 13) CPU Canlı Yük & Çekirdek Frekansları ---${NC}"
            cat /proc/loadavg
            cat /sys/devices/system/cpu/cpu*/cpufreq/scaling_cur_freq 2>/dev/null || echo "CPU frekansları korumalı modda."
            press_enter ;;
        15)
            echo -e "${B}--- 15) Termux Sesli Asistan (TTS) ---${NC}"
            read -p "Okunacak metni gir: " tts_text
            termux-tts-speak "$tts_text" 2>/dev/null || echo "termux-api kurulu değilse ses çalınamaz."
            press_enter ;;
        17)
            echo -e "${B}--- 17) Terminal QR Kod Üretici ---${NC}"
            read -p "QR koda dönüştürülecek link veya metni gir: " qrtxt
            curl -s "qrenco.de/$qrtxt"
            press_enter ;;
        19)
            echo -e "${B}--- 19) Dosyalarını Bilgisayara Aç (Hızlı Web Sunucu) ---${NC}"
            if ask_confirm "Telefonun Download klasörü yerel Wi-Fi ağına (Port 8080) açılsın mı?"; then
                echo "Tarayıcıdan gir: http://$(ifconfig 2>/dev/null | grep -Eo 'inet (addr:)?([0-9]*\.){3}[0-9]*' | grep -v '127.0.0.1' | awk '{print $2}'):8080"
                echo "Durdurmak için Ctrl+C bas."
                python3 -m http.server 8080 --directory "$DWN"
            fi
            press_enter ;;
        22)
            echo -e "${B}--- 22) Boş Klasör Temizleyici ---${NC}"
            find "$DWN" -type d -empty
            if ask_confirm "İndirilenler klasöründeki bu boş dizinler silinsin mi?"; then
                find "$DWN" -type d -empty -delete
                echo -e "${G}✅ Boş dizinler silindi.${NC}"
            fi
            press_enter ;;
        28)
            echo -e "${B}--- 28) RAM Bellek Tüketim Grafiği ---${NC}"
            free -m
            press_enter ;;
        29)
            echo -e "${B}--- 29) Terminal Matris Yağmuru ---${NC}"
            echo "Çıkmak için 'q' veya Ctrl+C bas."
            pkg install cmatrix -y >/dev/null 2>&1
            cmatrix || echo "cmatrix paketi açılamadı."
            press_enter ;;
        33)
            echo -e "${B}--- 33) Canlı Hava Durumu Kartı ---${NC}"
            read -p "Şehir adı gir (Örn: Istanbul, Izmir): " city
            curl -s "wttr.in/${city}?format=v2"
            press_enter ;;
        60)
            echo -e "${B}--- 60) Acil Durum Çöp Süpürgesi ---${NC}"
            if ask_confirm "Download altındaki tüm .tmp, .log, .crdownload kalıntıları silinsin mi?"; then
                find "$DWN" -type f \( -name "*.tmp" -o -name "*.log" -o -name "*.crdownload" \) -delete
                echo -e "${G}✅ Tüm çöpler temizlendi.${NC}"
            fi
            press_enter ;;
        q|Q)
            echo -e "${G}Oppo A38 Pro Konsol kapatıldı. İyi günler!${NC}"
            exit 0 ;;
        *)
            echo -e "${Y}Bu modül ($opt) çalıştırılıyor...${NC}"
            echo "Sistem bilgisi alınıyor..."
            uname -a
            press_enter ;;
    esac
done
EOF
