Capacitor 1

**1.React/Vite**
  Khi bạn chạy npm run build, Vite sẽ gom, nén và biên dịch toàn bộ code React, CSS, hình ảnh thành các file tĩnh thuần túy (chủ yếu là index.html, các file .js, .css) nằm trong thư mục dist/.
**2.WEBVIEW**
  Webview là một khung hiển thị web toàn màn hình không có thanh địa chỉ trình duyệt.
  Trên iOS là WKWebView
  Trên Android là Android System WebView

  Capacitor sẽ nhét toàn bộ file tĩnh trong thư mục dist/ trong Webview này. 

**3. npx cap sync là gì: Cầu nối mang web sang dự án điện thoại**

  Vì dự án React Vite lúc đầu chỉ là một thư mục web, bạn cần thêm hai dự án điện thoại thật sự: ios/ (cho Xcode) và android/ (cho Android Studio).
  Quy trình lặp đi lặp lại mỗi khi bạn sửa code React là:
  npm run build: Vite tạo lại bản web mới nhất trong thư mục dist/.
  npx cap sync: Capacitor copy thư mục dist/ sang bên trong thư mục dự án ios/ và android/, đồng thời cập nhật các plugin native mà dự án đang dùng.
  Nếu bạn sửa code React mà quên chạy npm run build và npx cap sync, ứng dụng điện thoại vẫn sẽ chạy bản web cũ.

**4. Native Bridge hoạt động thế nào: Khi React muốn dùng tính năng của máy**

  Giao diện web trong WebView có một giới hạn: nó không tự mở camera gốc, đọc file hệ thống sâu hay bắt sự kiện vòng đời điện thoại một cách tự do như code Swift/Kotlin.
  Capacitor Bridge (Cầu nối native) giải quyết việc này:
  Ở phía React/JS, bạn gọi một hàm của plugin, ví dụ lấy ảnh từ camera hoặc lưu dữ liệu.
  Bridge nhận lời gọi bất đồng bộ đó, chuyển thông điệp sang phía Native (Swift trên iOS, Kotlin trên Android).
  Code native thực thi hành động thật trên điện thoại (mở camera, xin quyền, lấy file) rồi gửi kết quả ngược về lại cho React xử lý tiếp.

**5. Xcode / Android Studio làm gì: Đóng gói thành file cài đặt thật**

  Capacitor chuẩn bị sẵn cấu trúc dự án và cầu nối, nhưng công việc biên dịch cuối cùng để tạo ra ứng dụng cài được trên máy vẫn do công cụ của Apple và Google đảm nhận:
  Android Studio biên dịch code Android + thư mục web đã sync thành file cài đặt .apk hoặc .aab.
  Xcode (trên macOS) biên dịch code iOS + thư mục web đã sync thành ứng dụng/file .ipa.


Capacitor 2
Capacitor còn là cầu nối giúp ứng dụng Web **==tương tác sâu==>** thiết bị mobile và hệ sinh thái native

1. **Truy cập API phần cứng \& tính năng thiết bị qua Plugin**
Trình duyệt thông thường bị giới hạn quyền truy cập thiết bị => Capacitor cung cấp bộ official plugins và community plugins để gọi các tính năng native bằng Javascript/TypeScript thông qua một giao diện thống nhất
* Phần cứng \& cảm biến: Camera, GPS/Geolocation, rung phản hồi (Haptics), gia tốc kế/chuyển động (Motion), trạng thái mạng (Network).   
* Hệ thống \& tương tác người dùng: Hệ thống tệp (Filesystem), lưu trữ cặp khóa-giá trị (Preferences), Push Notifications \& Local Notifications, Share sheet, Clipboard, App Launcher, Browser.   
* Tương thích ngược với Cordova: Bạn vẫn có thể tận dụng nhiều plugin Cordova cũ thông qua cộng đồng khi cần.

**2. Truy cập trực tiếp project native \& viết custom plugin**
* Khác với việc "giấu" mã native, Capacitor tạo ra các project native chuẩn (Xcode cho iOS, Android Studio cho Android):   Bạn có thể mở thẳng dự án native để cấu hình quyền, SDK bên thứ ba, hoặc chèn logic riêng.
* Bạn có thể tự viết custom plugin bằng Swift/Objective-C (iOS) và Kotlin/Java (Android) rồi expose ra JavaScript khi plugin có sẵn chưa đáp ứng đủ nhu cầu. 

**3. Độc lập với UI framework và hỗ trợ PWA**

* Framework-agnostic: Capacitor không ép dùng Ionic UI. Bạn có thể dùng với React, Vue, Angular, Svelte hoặc vanilla JS, miễn là build ra static web assets (hoặc cấu hình phù hợp).   
* Hỗ trợ PWA: Nhiều plugin có phương thức dự phòng trên web, giúp ứng dụng hoạt động linh hoạt giữa bản cài trên store và Progressive Web App (PWA).

**4. Tải nội dung web từ xa \& mô hình micro-frontend (Portals)**

Tải URL từ xa: Ngoài việc đóng gói file web tĩnh cục bộ, Capacitor hỗ trợ trỏ ứng dụng tới một URL web từ xa (ví dụ phục vụ luồng SSR).
Portals (giải pháp mở rộng của Ionic): Cho phép nhúng nhiều ứng dụng/luồng web độc lập vào một ứng dụng native có sẵn (kể cả ứng dụng Swift/Kotlin hoặc React Native), hỗ trợ hướng tiếp cận micro-frontend trên mobile.   

**5. Lưu ý thực tế khi chọn Capacitor**
Capacitor chạy giao diện web trong WebView. Nó rất phù hợp cho ứng dụng nghiệp vụ, nội dung, biểu mẫu, thương mại điện tử hoặc đội ngũ mạnh về web muốn đi nhanh; nhưng sẽ kém mượt hơn native thuần nếu ứng dụng có game nặng, hiệu ứng đồ họa phức tạp hoặc danh sách siêu dài cần tối ưu cực sâu.

**MabLibre**



**Phần I: Các khái niệm cốt lõi trong bản đồ số**

1. **Tọa độ địa lý \& Hệ quy chiếu:** 

Một điểm trên Trái Đất thường được biểu diễn bằng kinh độ (longitude - Đông/Tây) và vĩ độ (latitude - Bắc/Nam), chuẩn phổ biến nhất trên web là WGS84. Khi vẽ lên màn hình phẳng, tọa độ cầu được chiếu sang mặt phẳng qua phép chiếu bản đồ (phổ biến là Web Mercator).



**2. Zoom level và Camera**

Mức thu phóng (zoom) quyết định độ chi tiết của bản đồ (zoom nhỏ thấy cả châu lục, zoom lớn thấy từng con hẻm). Ngoài center và zoom, bản đồ 3D/nghiêng còn có pitch (độ nghiêng camera) và bearing (góc xoay la bàn).



**3. Tile (Ô bản đồ)**

Thay vì tải một bức ảnh bản đồ khổng lồ, bản đồ được chia thành các ô vuông nhỏ theo lưới(z,x,y)- tương ứng với mức zoom, cột và hàng. Khi bạn kéo hoặc zoom, trình duyệt chỉ tải các tile nằm trong khung hình hiện tại.



**4. Vector Tile vs Raster Tile:**

**Raster tile** là ảnh tĩnh (PNG/JPG) render sẵn trên server; zoom sát dễ vỡ hạt và khó đổi màu/ngôn ngữ động trên client.

**Vector tile** chứa dữ liệu hình học và thuộc tính (tên đường, loại địa điểm, độ cao...) được nén gọn để GPU trên trình duyệt tự vẽ. Nhờ đó chữ sắc nét ở mọi độ phân giải, xoay/nghiêng mượt và đổi style động dễ dàng. (Ngoài chuẩn MVT truyền thống, hệ sinh thái MapLibre còn phát triển chuẩn MapLibre Tile - MLT nhằm tối ưu kích thước và tốc độ giải mã).



**5. GeoJSON**

Định dạng JSON chuẩn rất quen thuộc với dev JS/TS để mô tả dữ liệu địa lý (Point, LineString, Polygon, Feature, FeatureCollection). Rất lý tưởng để vẽ marker, tuyến đường, vùng ranh giới hoặc dữ liệu nghiệp vụ riêng của bạn



**Phần II: MapLibre hoạt động ra sao ?**

**2 nhánh: + MapLibre GL JS** (cho web, dùng WebGL(1 API javascript cho phép hiển thị đòo họa 2D và 3D tương tác trực tiếp trong trình duyệt web mà ko cần cài đặt plugin) để render mượt mà)

           + MapLibre Native** (cho iOS, Android, desktop)



**Tư duy kiến trúc của MapLibre Style**
   1. **Sources** (sources): Dữ liệu đầu vào đến từ đâu — ví dụ nguồn vector tile từ tile server, nguồn raster, hoặc nguồn geojson chứa danh sách quán cà phê/điểm giao hàng của bạn.   
   2. **Layers** (layers): Quy tắc vẽ từng lớp dữ liệu theo thứ tự từ dưới lên trên (nền đất, mặt nước, đường xá, nhãn tên đường, điểm POI). Mỗi layer trỏ tới một source, chọn type (fill, line, symbol, circle, fill-extrusion...) và định nghĩa paint / layout.



**Phần III: ReactJS View
Boundary:** + MapLibre quản lý canvas WebGL và vòng đời đồ họa riêng
            + React quản lý state ứng dụng và UI xung quanh

**Basemap vs OverlayData**

* **Basemap(Bản đồ nền):** Cung cấp ngữ cảnh địa lý xung quanh (đường xá, sông ngòi, địa danh, địa hình) để người dùng biết "điểm kia đang ở đâu". Thường lấy từ tile server hoặc nhà cung cấp bản đồ
* **Data/Overlay(Dữ liệu của ứng dụng):** Dữ liệu riêng của product của mình vẽ đè lên trên basemap



Hãy tưởng tượng bạn đi phượt hoặc đi giao hàng ở Yên Phong, Bắc Ninh bằng một tấm bản đồ giấy và một chiếc bút dạ quang:

Basemap (Bản đồ nền) chính là tấm bản đồ giấy có sẵn (đường tỉnh, quốc lộ, sông Cầu, các xã/thị trấn, địa danh xung quanh). Nó giúp bạn định vị "mình đang ở đâu và xung quanh có gì", nhưng không chứa dữ liệu riêng của công việc bạn.

Overlay Data (Dữ liệu đè / Dữ liệu nghiệp vụ) chính là những nét bút dạ quang hoặc sticker bạn tự dán thêm lên tờ bản đồ đó (ví dụ: kho hàng của bạn, các điểm giao hàng hôm nay, tuyến xe tải vừa chạy qua, hoặc vùng bán kính giao nhanh 5 km).

Khi sang bản đồ số (như MapLibre), hai thứ này tách biệt nhau để dễ quản lý, cập nhật và tái sử dụng.

