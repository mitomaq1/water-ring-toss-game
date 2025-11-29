#!/usr/bin/env python3
import http.server
import socketserver
import sys
import os

# Port belirle
PORT = 8080
HOST = '127.0.0.1'

class GameHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        try:
            # İstenen dosya yolunu al
            file_path = self.path.lstrip('/')
            
            # Kök dizin için index.html
            if file_path == '' or file_path == '/':
                file_path = '/index.html'
            else:
                file_path = '/' + file_path
            
            # Dosya yolunu güvenli hale getir
            safe_path = os.path.join(os.getcwd(), file_path.lstrip('/'))
            
            # Dosyanın var olup olmadığını kontrol et
            if os.path.exists(safe_path) and os.path.isfile(safe_path):
                # MIME tipini belirle
                content_type = self.get_content_type(file_path)
                
                # Dosyayı oku
                with open(safe_path, 'rb') as f:
                    content = f.read()
                
                # Başarılı yanıt gönder
                self.send_response(200, content_type, content)
            else:
                # Dosya bulunamadı
                self.send_error(404, 'File Not Found')
                
        except Exception as e:
            print(f"Hata: {e}")
            self.send_error(500, 'Internal Server Error')
    
    def get_content_type(self, file_path):
        # Dosya uzantısına göre MIME tipi döndür
        if file_path.endswith('.html'):
            return 'text/html'
        elif file_path.endswith('.css'):
            return 'text/css'
        elif file_path.endswith('.js'):
            return 'application/javascript'
        elif file_path.endswith('.png'):
            return 'image/png'
        elif file_path.endswith('.jpg') or file_path.endswith('.jpeg'):
            return 'image/jpeg'
        elif file_path.endswith('.gif'):
            return 'image/gif'
        elif file_path.endswith('.svg'):
            return 'image/svg+xml'
        else:
            return 'application/octet-stream'
    
    def send_response(self, status_code, content_type, content):
        # HTTP yanıtını gönder
        self.send_response(status_code)
        self.send_header('Content-type', content_type)
        self.send_header('Content-Length', str(len(content)))
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()
        self.wfile.write(content.encode('utf-8'))
    
    def send_error(self, status_code, message):
        # Hata yanıtı gönder
        self.send_response(status_code, 'text/plain', message.encode())

def main():
    try:
        # Server'ı oluştur
        with socketserver.TCPServer((HOST, PORT), GameHTTPRequestHandler) as httpd:
            server_address = (HOST, PORT)
            
            print(f"Water Ring Toss oyunu çalışıyor:")
            print(f"Adres: http://{HOST}:{PORT}")
            print(f"Çalışma dizini: {os.getcwd()}")
            print("Durdurmak için Ctrl+C basın...")
            
            # Server'ı başlat
            httpd.serve_forever()
            
    except KeyboardInterrupt:
        print("\nServer durduruluyor...")
    except Exception as e:
        print(f"Server hatası: {e}")

if __name__ == "__main__":
    main()