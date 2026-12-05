# PRD: Học MapLibre bằng bản đồ quán cà phê

Ứng dụng học MapLibre trên repo hiện tại: Vite, React 19, TypeScript, Tailwind, shadcn (`components.json` đã trỏ registry `@mapcn`). `maplibre-gl` đã có trong dependencies; component map chưa được cài. Màn hình chính (`src/features/Home/index.tsx`) vẫn là placeholder. Cùng một web app chạy trên trình duyệt và được đóng gói bằng Capacitor 9 cho Android và iOS.

Ràng buộc kỹ thuật dưới đây lấy từ skill mapcn trong repo và các API công khai không cần khóa.

## Vấn đề

Người đang học React muốn hiểu ba thao tác cốt lõi của bản đồ — truy vấn theo vùng đang xem, gắn dữ liệu người dùng vào một địa điểm, và vẽ đường đi — rồi chạy chính luồng đó trên điện thoại thật, không chỉ thu nhỏ cửa sổ trình duyệt. Các ví dụ thường tách rời, hoặc đòi backend và tài khoản. Thiếu một ứng dụng nhỏ để tự kiểm tra viewport, marker, route, và cách WebView xin quyền vị trí.

## Đối tượng

Một lập trình viên React, dùng app như bài tập. Không có người dùng cuối, không có tài khoản.

## Thành công

Coi là xong khi các điều sau đúng trên Chrome máy tính, trên viewport hẹp, và trong app Android (máy hoặc emulator):

- Kéo hoặc zoom bản đồ xong, danh sách quán cà phê khớp vùng đang nhìn thấy.
- Bấm lưu hoặc bỏ lưu một quán; tải lại, danh sách yêu thích vẫn còn.
- Từ một quán, thấy đường đi xuất phát từ vị trí hiện tại, vẽ trên bản đồ. Trên Android, lần đầu app xin quyền vị trí và vẽ được đường sau khi được cấp.
- Màn hình rộng: bản đồ và danh sách cạnh nhau. Màn hình hẹp và app native: bản đồ full, danh sách mở được, luôn có cách về bản đồ, nội dung không chui vào tai thỏ hay thanh trạng thái.

Dự án iOS nằm trong repo và dùng cùng mã web. Chạy trên simulator hoặc máy iOS là một phần của “xong” khi có macOS và Xcode. Máy Linux hiện tại không biên dịch được iOS; không lấy việc chưa chạy được iOS trên Linux làm tiêu chí thất bại.

Tiêu chí này là bộ lọc: ý tưởng mới chỉ vào bản này nếu nó giúp một điều trên. Phần còn lại để bản sau.

## Phạm vi

Ba việc, một màn hình:

1. **Tìm theo vùng đang xem.** Bản đồ là bộ lọc. Khi người dùng ngừng kéo hoặc zoom, app hỏi các quán cà phê nằm trong khung nhìn đó và hiện marker cùng danh sách.
2. **Yêu thích.** Lưu và bỏ lưu trên máy này. Xem danh sách đã lưu, chọn một quán thì bản đồ bay tới quán đó.
3. **Đường đi.** Từ vị trí hiện tại tới quán đã chọn. Đường là một nét trên bản đồ, kèm khoảng cách hoặc thời gian nếu API trả về. Không dẫn đường từng ngã rẽ, không giọng nói.
4. **Vỏ native.** Cùng bản build web (`dist`) được Capacitor 9 nhúng vào Android và iOS. Không viết UI native riêng. Sửa web xong thì build lại và đồng bộ sang project native.

Bố cục chỉ cần hai “nơi”: bản đồ, và một bề mặt danh sách (quán trong vùng / yêu thích / chi tiết quán). Trên màn hình rộng, danh sách đứng cạnh bản đồ. Trên màn hình hẹp, danh sách là lớp trượt hoặc một chế độ thay thế, luôn có cách về bản đồ. Không chốt pixel, màu, hay từng nút ở đây.

```mermaid
flowchart LR
  viewport[VungBanDo] --> cafes[QuanTrongVung]
  cafes --> save[LuuYeuThich]
  save --> store[BoNhoMay]
  cafes --> route[DuongDi]
  geo[ViTriHienTai] --> route
  web[WebAppVite] --> browser[TrinhDuyet]
  web --> cap[Capacitor9]
  cap --> android[Android]
  cap --> ios[iOS]
  route --> line[NetTrenBanDo]
```

## Ngoài phạm vi

- Backend, đăng nhập, đồng bộ nhiều thiết bị, chia sẻ danh sách.
- Đánh giá, ảnh, giờ mở cửa, đặt chỗ, thanh toán.
- Tìm theo từ khóa hoặc địa chỉ. Bộ lọc duy nhất của bản này là khung bản đồ.
- Dẫn đường từng bước, định vị liên tục khi đang di chuyển, định vị nền, bản đồ offline.
- Đưa lên Google Play hoặc App Store, tài khoản developer, chữ ký phát hành, icon và splash hoàn chỉnh.
- Nút vị trí một lần của Android (Location Button) dành cho chính sách Play. Bản học không phân phối qua Play nên chưa cần. Nếu sau này target API 37 và đăng Play, phải xem lại chính sách vị trí.
- Basemap tự host, clustering cho dataset lớn, globe, UI viết bằng Swift hoặc Kotlin.

## Ràng buộc kỹ thuật

Giữ mức học tập: mọi thứ chạy trên trình duyệt, không khóa API.

- **Bản đồ:** cài `@mapcn/map` bằng shadcn CLI, dùng basemap CARTO mặc định. MapLibre nhận tọa độ `[kinh độ, vĩ độ]`. `<Map>` cần cha có chiều cao; trên điện thoại cha nên là chiều cao viewport.
- **Quán cà phê:** Overpass (OpenStreetMap), `amenity=cafe`, theo bounding box của viewport. Gọi khi người dùng dừng tương tác, không gọi trên mỗi frame kéo. Server công cộng có giới hạn tần suất; lỗi mạng hoặc quá tải phải có trạng thái trống, không làm vỡ bản đồ.
- **Đường đi:** OSRM demo (không khóa) trả về hình học tuyến. `MapRoute` chỉ vẽ mảng tọa độ được truyền vào; phần fetch nằm ngoài component map. Server demo không dùng cho sản phẩm thật — chấp nhận được vì đây là bài học.
- **Vỏ app:** Capacitor 9 (`@capacitor/core`, CLI, `android`, `ios`). `webDir` là `dist` của Vite. Capacitor 9 cần Node 24 trở lên. Android build trên Linux bằng Android Studio. Thư mục `ios/` vẫn được tạo và commit; biên dịch cần macOS và Xcode. iOS 9 dùng SwiftUI làm điểm vào — để CLI tạo project, không tự viết entry point.
- **Vị trí:** `@capacitor/geolocation` (bản 9). Trên web nó rơi về Geolocation của trình duyệt; trên máy nó xin quyền native. Android khai báo `ACCESS_COARSE_LOCATION` và `ACCESS_FINE_LOCATION`. iOS cần cả `NSLocationWhenInUseUsageDescription` và `NSLocationAlwaysAndWhenInUseUsageDescription` trong `Info.plist` (plugin yêu cầu chuỗi thứ hai dù app chỉ dùng vị trí khi đang mở). Từ chối quyền thì không vẽ đường, và nói rõ vì sao. Không theo dõi vị trí nền.
- **Mạng và bản đồ trong WebView:** tile CARTO, Overpass và OSRM đều là HTTPS, không cần cleartext. MapLibre dùng WebGL; project Android giữ tăng tốc phần cứng của WebView. Vùng an toàn (tai thỏ, thanh trạng thái) xử lý bằng CSS safe-area, không bằng layout native.
- **Yêu thích:** `localStorage` trong WebView. Không đổi sang plugin Preferences. Xóa dữ liệu app là mất danh sách — giới hạn đã biết, vì không có máy chủ.
- **Mặc định:** mở bản đồ ở một thành phố Việt Nam (Hà Nội) để có quán cà phê ngay. Người học vẫn pan đi nơi khác; dữ liệu đi theo vùng đang xem, không khóa quốc gia.

## Rủi ro

- Overpass và OSRM công cộng chậm hoặc từ chối khi gọi dồn dập. Debounce và một request tại một thời điểm là phần của bài học, không phải tối ưu hóa sớm.
- Quán cà phê trên OSM không đủ ở một số vùng. Trạng thái “không có quán trong khung này” là đúng, không cần dữ liệu giả.
- GPS điện thoại có thể lệch hoặc bị từ chối. Đường đi phụ thuộc quyền vị trí; tìm quán và yêu thích thì không.
- Node dưới 24 thì Capacitor 9 không cài được. Kiểm tra phiên bản trước khi thêm native project.
- iOS không chạy được trên Linux. “Có project iOS trong repo” và “đã mở trên simulator” là hai mốc khác nhau.
- WebView đời cũ có thể không có WebGL mà MapLibre cần. Bản học nhắm máy và emulator hiện tại, không hỗ trợ Android quá cũ.
