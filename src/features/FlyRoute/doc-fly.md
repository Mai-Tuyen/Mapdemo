# Hành trình bay `/fly` — ghi chú học CesiumJS

Trang này là một quả địa cầu 3D. Máy bay VN216 bay từ Nội Bài (HAN) tới Tân Sơn Nhất (SGN), đi qua 13 waypoint, trong 8 phút thời gian mô phỏng. Mục tiêu của trang là cho bạn thấy Cesium suy nghĩ về không gian và thời gian như thế nào, bằng một chuyến bay có thể tua, tạm dừng và theo dõi.

Mở trang: chạy app rồi vào [`/fly`](/fly). Từ trang chủ có link sang demo này.

---

## 1. Cesium là gì, khác bản đồ 2D ở đâu

Trang chủ dùng MapLibre: một mặt phẳng lát gạch ảnh, camera nhìn từ trên xuống, tọa độ là kinh độ / vĩ độ trên màn hình.

Cesium dựng **quả cầu WGS84** bằng WebGL. Mỗi thứ bạn thấy (máy bay, nhãn, đường bay, ảnh vệ tinh) là hình học trong không gian 3D, được camera chiếu lên canvas. Thời gian cũng là một trục của scene: Cesium có đồng hồ riêng, và nhiều thuộc tính là hàm theo thời gian chứ không phải một số cố định.

Ba ý nên giữ trong đầu khi đọc code:

1. **Vị trí cuối cùng luôn là `Cartesian3`**: mét trong hệ tọa độ địa tâm (ECEF). `longitude`, `latitude`, `height` chỉ là cách người ta nhập liệu. `Cartesian3.fromDegrees(lon, lat, height)` đổi sang ECEF. `height` là mét **phía trên ellipsoid WGS84**, không phải mét trên mặt đất thật.
2. **Entity là đơn vị nội dung.** Một entity có tên, vị trí, và các “graphics”: `polyline`, `point`, `billboard`, `label`, `path`. Cesium tự vẽ chúng mỗi frame.
3. **Property là giá trị có thể đổi theo thời gian.** Hằng số thì ghi thẳng. Giá trị theo clock thì dùng `SampledPositionProperty` hoặc `CallbackProperty`. Mỗi tick, Cesium hỏi “lúc `clock.currentTime` thì giá trị là gì?” rồi vẽ.

Viewer, entity và property là ba lớp. Viewer sở hữu scene, camera, clock và `viewer.entities`. Entity gom các graphics. Property cung cấp số liệu cho graphics.

---

## 2. Cách dùng trang

Sidebar bên trái (trên mobile nằm dưới, cao tối đa khoảng 46% màn hình). Quả cầu chiếm phần còn lại.

| Việc bạn làm | Chuyện xảy ra |
| --- | --- |
| Để trang tự chạy | Đồng hồ Cesium chạy với tốc độ mặc định **20×**. 8 phút bay trôi trong khoảng 24 giây đồng hồ tường. |
| **Tạm dừng / Phát** | Bật tắt `clock.shouldAnimate`. Vị trí máy bay đứng im khi tạm dừng. |
| **1× / 10× / 20× / 60×** | Đặt `clock.multiplier`. 1× là thời gian mô phỏng chạy đúng tốc độ thật (8 phút). 60× tua hết chuyến trong 8 giây. |
| Thanh tiến trình | Kéo tới một giây bất kỳ trong 0…480. Đây là `seek`, đặt thẳng `clock.currentTime`. |
| **Theo dõi máy bay** | Gán `viewer.trackedEntity` vào entity máy bay. Camera bám theo. Bấm waypoint lúc đang theo dõi thì tua thời gian tới waypoint đó nhưng không bay camera đi chỗ khác. |
| **Toàn cảnh** | Bỏ theo dõi, `camera.flyTo` cả đường bay: hướng 28°, nhìn xuống 32°, cách khoảng 1 450 km. |
| **Phát lại** | Đưa clock về thời điểm xuất phát và bật chạy. |
| Bấm một waypoint | Tua clock tới giây máy bay đi qua điểm đó, chọn entity (InfoBox hiện tên và độ cao), rồi bay camera tới nếu chưa bật theo dõi. |
| Widget của Cesium | Góc dưới có thanh timeline và đồng hồ. Góc trên có chọn chế độ xem (3D / Columbus / 2D), toàn màn hình, và nút hướng dẫn chuột. Bấm vào điểm hoặc máy bay để mở InfoBox. |

Đọc số trên sidebar và nhãn trên cầu theo quy ước này: **số mét là độ cao thật**. Hình vẽ trên cầu được phóng **×24** để đường bay không dính vào mặt ellipsoid khi nhìn toàn cảnh. 10 670 m thật chỉ bằng khoảng 0,17% bán kính Trái Đất (6 371 km), nên nếu vẽ đúng mét thì từ xa đường bay trông như nằm trên mặt cầu.

Hai nét trên cầu:

- Nét đứt sáng: toàn bộ quỹ đạo kế hoạch, vẽ một lần, không phụ thuộc clock.
- Vệt vàng phát sáng: phần máy bay **đã bay**, dài ra phía sau theo thời gian.

Chấm waypoint đang là điểm active chuyển sang vàng và to hơn. Từ mỗi waypoint có một đoạn thẳng trắng xuống mặt ellipsoid: đó là “cột độ cao” của điểm đó. Máy bay cũng có một đoạn vàng từ vị trí hiện tại xuống đúng kinh/vĩ độ trên mặt ellipsoid.

---

## 3. Dữ liệu chuyến bay

Nguồn nằm trong `services/`. Không có API mạng. `fetchFlightPlan()` trả về kế hoạch dựng sẵn.

### Waypoint

13 điểm, mỗi điểm có mã, tên, kinh độ, vĩ độ, độ cao thật (mét) và `secondsFromStart` (tính sau).

| # | Mã | Tên | Độ cao thật |
| --- | --- | --- | --- |
| 1 | HAN | Nội Bài | 12 m |
| 2 | HBI | Hòa Bình | 2 800 m |
| 3 | THH | Thanh Hóa | 6 400 m |
| 4 | VII | Vinh | 9 800 m |
| 5 | VDH | Đồng Hới | 10 670 m |
| 6 | HUI | Huế | 10 670 m |
| 7 | DAD | Đà Nẵng | 10 670 m |
| 8 | QNG | Quảng Ngãi | 10 670 m |
| 9 | UIH | Quy Nhơn | 10 670 m |
| 10 | TBB | Tuy Hòa | 9 200 m |
| 11 | CXR | Nha Trang | 6 100 m |
| 12 | PHH | Phan Thiết | 2 800 m |
| 13 | SGN | Tân Sơn Nhất | 10 m |

Tọa độ và độ cao là kế hoạch demo, lấy cảm hứng từ đường bay bắc–nam, không phải bản ghi ADS-B.

### Từ waypoint thành mẫu dày

`buildSamples` trong `services/api.ts`:

1. Đo từng chặng bằng **haversine** trên hình cầu bán kính 6 371 km. Cesium nội bộ dùng ellipsoid; haversine ở đây chỉ để chia thời gian và ước lượng quãng đường sidebar.
2. Chia mỗi chặng thành bước khoảng **20 km**. Mỗi bước là một `FlightSample`: kinh, vĩ, độ cao, giây.
3. Kinh/vĩ nội suy tuyến tính theo tỷ lệ bước. Độ cao nội suy bằng **smoothstep** `t² (3 − 2t)` trên từng chặng, nên máy bay lên và xuống êm ở hai đầu chặng, còn ở giữa chặng thì dốc hơn.
4. Thời gian gán theo quãng đường đã đi. Cả chuyến cố định **480 giây** mô phỏng, không theo vận tốc gió hay lịch bay thật. Bay đều theo mặt đất: đoạn dài chiếm nhiều giây hơn.

Kết quả là một `FlightPlan`: `callsign` VN216, `distanceMeters`, `durationSeconds`, `waypoints`, `samples`, và `altitudeScale = 24`.

`telemetryAt` tìm mẫu quanh giây hiện tại bằng tìm nhị phân, rồi nội suy kinh/vĩ/độ cao cho sidebar. Điểm active là waypoint cuối cùng có `secondsFromStart <= elapsed`.

Hai nguồn sự thật song song, cố ý:

- **Cesium** nội suy `SampledPositionProperty` để đặt máy bay và vẽ vệt.
- **Sidebar** nội suy lại từ cùng mảng `samples` qua `telemetryAt`, vì React không đọc vị trí ECEF mỗi frame. Nhịp cập nhật UI là khoảng 150 ms (`clock.onTick`), đủ mượt cho chữ và thanh kéo, nhẹ hơn việc setState mỗi frame (~60 Hz).

---

## 4. Luồng trong app

Cấu trúc thư mục giống feature Home: `views`, `components`, `hooks`, `services` (`type.ts`, `api.ts`, `query.ts`, `mutation.ts`), cộng `router.ts`.

```
router.ts          /fly, lazy + Suspense
views/index.tsx    ghép sidebar + map, theme, query
services/query.ts  useFlightPlanQuery — cache TanStack Query, staleTime vô hạn
services/mutation  Phát lại ghi lại FLIGHT_PLAN vào cache
hooks/use-fly-scene.ts      vòng đời React: mount, state, nút bấm
hooks/create-flight-scene.ts  toàn bộ Cesium, không chứa JSX
components/fly-map.tsx       cái div Cesium gắn vào
components/flight-sidebar.tsx  điều khiển và danh sách waypoint
```

`useFlyScene` tạo scene một lần trong `useEffect` và `destroy()` lúc unmount (`viewer.destroy()`, gỡ listener, ngắt `ResizeObserver`). Cesium giữ WebGL context và worker; quên destroy sẽ rò bộ nhớ khi rời `/fly`.

Nút bấm không đụng entity. Chúng gọi handle (`seekSeconds`, `togglePlaying`, `setSpeed`, `setFollow`, …). Handle sửa **clock** hoặc **camera**. Frame tiếp theo Cesium tự hỏi lại mọi property.

---

## 5. Viewer: cái vỏ của quả cầu

`mountFlightScene` tạo `Viewer` gắn vào div của `FlyMap`.

Những thứ bật vì chúng dạy Cesium và hữu ích khi demo:

- `animation` và `timeline`: đồng hồ và thước thời gian gốc của Cesium. Kéo thước là đang sửa cùng một `clock` mà sidebar đang đọc.
- `sceneModePicker`: 3D, Columbus view (bản đồ trải trên mặt phẳng nhưng vẫn có độ cao), và 2D. Cùng một entity, ba cách chiếu.
- `fullscreenButton`, `navigationHelpButton`: điều khiển camera bằng chuột (xoay, nghiêng, zoom) là của Cesium, có trang hướng dẫn ngay trên widget.
- `infoBox` và `selectionIndicator`: bấm entity thì hiện `name` + `description`. Waypoint ghi độ cao thật trong HTML description.
- `shouldAnimate: true`: clock chạy ngay khi scene mở.

Những thứ tắt vì demo không cần tìm địa danh hay đổi lớp nền: `baseLayerPicker`, `geocoder`, `homeButton`.

### Ảnh vệ tinh và “địa hình”

```ts
terrainProvider: new EllipsoidTerrainProvider()
baseLayer: ImageryLayer + UrlTemplateImageryProvider
  url: https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}
```

`UrlTemplateImageryProvider` xin ảnh theo ô `{z}/{x}/{y}`, cùng ý tưởng tile XYZ của bản đồ 2D, nhưng Cesium dán các ô đó lên mặt ellipsoid.

`EllipsoidTerrainProvider` là mặt cầu trơn, cao độ 0. Không có DEM, núi không nổi. Vì vậy cột độ cao cắm xuống **mặt ellipsoid**, và `depthTestAgainstTerrain` đang so với mặt cầu đó: thứ nằm sau cầu bị khuất.

Muốn núi thật sau này thì thay terrain provider (ví dụ Cesium World Terrain) và cân nhắc `clampToGround`. Trang này cố ý không làm vậy, để độ cao đường bay là số mình đưa vào, không bị mặt đất cắt.

### `CESIUM_BASE_URL`

Cesium tải worker, texture và icon widget **lúc chạy**, không nằm hết trong bundle Vite. `vite.config.ts` định nghĩa `CESIUM_BASE_URL = "/cesiumStatic"` và phục vụ `Assets`, `ThirdParty`, `Widgets`, `Workers` từ `node_modules/cesium/Build/Cesium`. Bản build copy các thư mục đó vào `dist/cesiumStatic`. Thiếu bước này, Viewer tạo được nhưng worker hình học / ảnh sẽ 404.

`widgets.css` được import trong `create-flight-scene.ts`. `src/index.css` phải trả lại `img` và `svg` bên trong `.cesium-viewer`, vì Tailwind preflight đặt `img, svg { display: block; max-width: 100% }` và làm vỡ icon widget.

---

## 6. Đồng hồ: thời gian là dữ liệu

```ts
start = JulianDate.fromIso8601('2026-06-15T06:00:00Z')
stop  = start + plan.durationSeconds   // +480 giây
clock.clockRange = ClockRange.LOOP_STOP
clock.multiplier = 20                   // mặc định
```

`JulianDate` là thời điểm thiên văn Cesium dùng nội bộ (ngày Julius + giây), không phải `Date` của JS. Mọi sample vị trí gắn với một `JulianDate`.

Các trường đáng học:

| Trường | Ý nghĩa trên trang này |
| --- | --- |
| `startTime` / `stopTime` | Cửa sổ mô phỏng. Timeline được `zoomTo(start, stop)` để thấy cả chuyến. |
| `currentTime` | “Bây giờ” của máy bay. Seek và bấm waypoint chỉ việc gán field này. |
| `multiplier` | Số giây mô phỏng trên một giây tường. Sidebar gọi là 1×, 10×, 20×, 60×. |
| `shouldAnimate` | Play / pause. |
| `clockRange = LOOP_STOP` | Tới `stopTime` thì clock nhảy về `startTime` và tiếp tục. `CLAMPED` thì dừng ở cuối. `UNBOUNDED` thì chạy ra ngoài khoảng đã có sample. |
| `onTick` | Sự kiện mỗi frame đồng hồ. React nghe ở đây, có chặn 150 ms. |

`ExtrapolationType.HOLD` trên position: trước sample đầu và sau sample cuối, vị trí giữ nguyên điểm biên. Máy bay không biến mất và không bị nội suy văng ra ngoài Trái Đất khi clock vòng lại.

---

## 7. `SampledPositionProperty`: quỹ đạo theo thời gian

Đây là trái tim của mô phỏng.

```ts
const position = new SampledPositionProperty()
position.setInterpolationOptions({
  interpolationDegree: 1,
  interpolationAlgorithm: LagrangePolynomialApproximation
})
for (const sample of plan.samples) {
  position.addSample(
    JulianDate.addSeconds(start, sample.secondsFromStart, new JulianDate()),
    Cartesian3.fromDegrees(sample.longitude, sample.latitude, displayAltitude(sample.altitudeMeters))
  )
}
```

Bạn không viết `entity.position = cartesian` một lần rồi `requestAnimationFrame` tự cộng vận tốc. Bạn **khai báo các mốc**, Cesium **hỏi vị trí tại `currentTime`**. Tua, pause, đổi tốc độ đều không đụng lại danh sách mẫu.

`interpolationDegree: 1` + Lagrange nghĩa là **nội suy tuyến tính** giữa hai mẫu kề nhau. Bậc cao hơn sẽ uốn qua nhiều mẫu, đường mượt hơn nhưng có thể lượn khỏi các waypoint. Bậc 1 bám đúng từng mẫu 20 km.

`referenceFrame` mặc định là `ReferenceFrame.FIXED`: tọa độ gắn với Trái Đất đang quay, đúng cho máy bay. `INERTIAL` gắn với không gian quán tính, dùng cho vệ tinh hơn là cho chuyến bay này.

`displayAltitude` nhân mét thật với 24 **trước** khi đưa vào Cesium. Nhãn và sidebar gọi `formatAltitude` trên mét thật, không nhân.

Entity máy bay nhận `position` này. Mọi thứ cần “máy bay đang ở đâu” đều hỏi cùng một property: `PathGraphics`, `VelocityOrientationProperty`, và `CallbackProperty` của cột độ cao.

---

## 8. Hai cách vẽ đường: `PolylineGraphics` và `PathGraphics`

Cả hai đều ra một dải trên cầu. Khác nhau ở **dữ liệu đến từ đâu**.

### Polyline: danh sách điểm, không có đồng hồ

Đường kế hoạch:

```ts
polyline: new PolylineGraphics({
  positions: plan.samples.map((sample) =>
    Cartesian3.fromDegrees(sample.longitude, sample.latitude, displayAltitude(sample.altitudeMeters))
  ),
  width: 2,
  arcType: ArcType.NONE,
  material: new PolylineDashMaterialProperty({ color: ROUTE_COLOR, dashLength: 16 })
})
```

`positions` là một mảng `Cartesian3` cố định. Clock chạy, nét đứt không dài ra và không ngắn lại.

`arcType`:

- `ArcType.GEODESIC` (mặc định của polyline): đoạn nối đi theo cung lớn trên ellipsoid. Hợp đường đi trên mặt đất.
- `ArcType.RHUMB`: đường la bàn, góc phương vị không đổi.
- `ArcType.NONE`: nối **thẳng trong không gian ECEF**. Với đường có độ cao, đây là lựa chọn để nhìn thấy quỹ đạo 3D. Cung geodesic giữa hai điểm cao có thể bị kéo về phía mặt cầu. Mẫu dày 20 km làm các đoạn thẳng ngắn, nhìn từ xa vẫn là một đường bay cong theo Trái Đất.

`clampToGround` không bật. Bật lên thì đường bị dán xuống cao độ 0 và mất toàn bộ bài học về độ cao.

Cột độ cao waypoint là polyline thứ hai: đúng hai điểm, cùng kinh/vĩ, một điểm ở height 0 và một điểm ở height đã phóng đại. Cột của máy bay dùng cùng kiểu polyline, nhưng `positions` là `CallbackProperty` nên hai đầu cột đổi mỗi frame.

### Path: vết của một entity đang chuyển động

```ts
path: new PathGraphics({
  width: 5,
  resolution: 1,
  leadTime: 0,
  trailTime: plan.durationSeconds,
  material: new PolylineGlowMaterialProperty({ glowPower: 0.18, color: FLOWN_COLOR })
})
```

`PathGraphics` không nhận mảng điểm. Nó **lấy mẫu `entity.position` theo thời gian**:

- `trailTime`: bao nhiêu giây **phía sau** `currentTime` được vẽ. Để bằng cả chuyến (480) nên vệt là mọi chỗ đã bay từ lúc cất cánh.
- `leadTime: 0`: không vẽ phía trước mũi máy bay. Đặt leadTime > 0 sẽ hiện đoạn sắp bay, lấy từ chính position property (vì tương lai đã có sample).
- `resolution: 1`: bước lấy mẫu tối đa 1 giây dọc theo path. Mặc định của Cesium là 60 giây; với đường cong lên xuống, 60 giây sẽ làm vệt bị gãy đoạn. Số càng nhỏ, vệt càng mịn và càng tốn lúc dựng hình.

Đổi `trailTime` thành 30 và bạn sẽ thấy ý “vết theo thời gian” rõ hơn nét đứt: chỉ còn nửa phút vừa bay, phần cũ biến mất. Nét đứt vẫn nằm đó vì nó không biết clock.

`PolylineGlowMaterialProperty` là vật liệu của đường, không phải đèn trong scene. `PolylineDashMaterialProperty` cũng vậy. Material trong Cesium là cách tô primitive (màu, nét đứt, phát sáng), gắn vào graphics bằng một property.

---

## 9. Entity máy bay

```ts
viewer.entities.add({
  position,
  orientation: new VelocityOrientationProperty(position),
  viewFrom: new Cartesian3(-22000, 0, 12000),
  point: { ... },
  billboard: { image, rotation: CallbackProperty(...) },
  label: { text: CallbackProperty(...) },
  path: ...
})
```

Một entity, nhiều graphics. Chúng cùng vị trí vì cùng `position`.

### `VelocityOrientationProperty`

Mỗi lần hỏi, Cesium lấy đạo hàm vị trí (vận tốc) rồi trả về một `Quaternion`: máy bay 3D sẽ chúc mũi theo hướng đang bay, và “hướng lên” theo ellipsoid truyền vào (mặc định WGS84).

Trang này gắn orientation vào entity để đúng mẫu Cesium, sẵn cho lúc thay billboard bằng `model` glTF. Icon SVG hiện tại **không** dùng quaternion đó. `billboard.rotation` là một góc radian trên mặt màn hình, nên `headingRadians` tự tính: lấy vị trí hiện tại và vị trí sau 12 giây, đổi hiệu kinh/vĩ ra thành phần đông và bắc, rồi `atan2`. Mười hai giây là đủ dài để hướng ổn định giữa hai mẫu, đủ ngắn để ôm khúc cua.

`point` màu vàng nằm dưới icon để còn một dấu vị trí chính xác khi icon bị thu nhỏ.

`disableDepthTestDistance: Number.POSITIVE_INFINITY` trên point, billboard và label: chúng luôn vẽ đè lên cầu, không bị mặt ellipsoid nuốt khi camera nhìn nghiêng. Polyline vẫn chịu depth test, nên cột cao có thể khuất sau địa cầu — đó là dấu hiệu thứ đó thật sự nằm trong không gian 3D.

### `CallbackProperty`

```ts
new CallbackProperty((time) => aircraftLabel(plan, start, time), false)
```

Tham số thứ hai `false` nghĩa là giá trị **không hằng**. Cesium gọi hàm này khi cần vẽ, truyền `JulianDate` hiện tại. Nhãn máy bay thành `VN216` cộng độ cao thật tại giây đó. Chấm waypoint cũng dùng callback để đổi cỡ và màu khi `telemetryAt(...).activeWaypointId` trùng id của nó.

Dùng callback khi quy tắc hiển thị là code của bạn. Dùng `SampledPositionProperty` khi quy tắc là “nội suy các mốc đã biết”.

### Nhãn waypoint

`NearFarScalar(40_000, 1.05, 1_800_000, 0.42)` thu chữ theo khoảng cách camera: gần 40 km thì scale ~1.05, xa 1 800 km thì còn ~0.42. Nhãn lệch trái/phải xen kẽ để đỡ đè lên nhau. `pixelOffset` là pixel màn hình, không phải mét trên cầu.

---

## 10. Camera

Camera Cesium có vị trí và hướng trong không gian ECEF. Bạn điều khiển bằng chuột; code chỉ gọi vài lệnh có chủ đích.

| Hành động | API | Ý |
| --- | --- | --- |
| Toàn cảnh | `viewer.flyTo(routeEntity, { offset: HeadingPitchRange })` | Bay có thời gian (1,4 s) tới entity đường bay. `heading` 28°, `pitch` −32° (âm là nhìn xuống), `range` 1 450 km. |
| Theo dõi | `viewer.trackedEntity = aircraft` | Mỗi frame camera giữ khoảng cách tương đối. Offset gợi ý là `viewFrom`: trong hệ đông–bắc–lên của entity, x = −22 km (về phía tây), z = +12 km. |
| Bỏ theo dõi | `trackedEntity = undefined` rồi `camera.cancelFlight()` | Cắt animation camera đang dở, trả quyền cho chuột. |
| Tới một waypoint | `flyTo(entity, { offset: HeadingPitchRange(35°, −28°, range) })` | `range = max(90 km, độ cao vẽ × 2,4)` để điểm thấp vẫn thấy vùng quanh sân bay, điểm cao (đã ×24) không bị camera chui vào trong cột. |
| Đổi kích thước layout | `ResizeObserver` → `viewer.resize()` | Canvas WebGL không tự biết div flex đổi chiều cao. |

`flyTo` trả về Promise. Code nuốt lỗi khi bạn bấm thao tác khác giữa chừng (`cancelFlight` làm promise reject). Đó là hủy có chủ đích, không phải lỗi dữ liệu.

---

## 11. Một frame diễn ra thế nào

1. Clock cộng `currentTime` thêm `multiplier / fps` giây mô phỏng nếu đang play.
2. `onTick` chạy. Sau mỗi 150 ms, React nhận `elapsedSeconds`, `playing`, `speed` và tính telemetry cho sidebar.
3. Với entity máy bay, Cesium gọi `position.getValue(currentTime)` → Lagrange bậc 1 → `Cartesian3`.
4. `VelocityOrientationProperty` và callback heading, nhãn, cột độ cao, cỡ chấm waypoint đều được hỏi lại với cùng `currentTime`.
5. `PathGraphics` lấy mẫu position từ `currentTime - trailTime` đến `currentTime + leadTime`, bước `resolution` giây, rồi vẽ vệt.
6. Polyline kế hoạch dùng mảng có sẵn, không hỏi clock.
7. Scene vẽ ellipsoid, tile ảnh, primitive đường, billboard, nhãn, widget DOM.

Pause chỉ dừng bước 1. Seek nhảy `currentTime` rồi các bước 3–7 chạy với thời điểm mới, nên vệt vàng và nhãn nhảy theo ngay, không cần tween riêng.

---

## 12. Thư viện và vai trò

| Thư viện | Vai trò trên `/fly` |
| --- | --- |
| `cesium` `^1.148.1` | Globe, Viewer, entity, thời gian, đường, ảnh. Gói npm kéo theo `@cesium/engine` và `@cesium/widgets`. |
| `react` 19 + `react-router` | Trang `/fly`, lifecycle gắn/gỡ Viewer. |
| `@tanstack/react-query` | Giữ `FlightPlan` trong cache. Mutation “phát lại” ghi lại đúng object kế hoạch gốc. |
| `vite` | `CESIUM_BASE_URL`, middleware `/cesiumStatic`, copy asset lúc build. |
| Tailwind + shadcn (`Button`, `ToggleGroup`) | Sidebar. Không style quả cầu. |
| `lucide-react` | Icon máy bay, play, pause, bản đồ, sáng/tối. |
| Ảnh Esri World Imagery | Lớp nền. Credit nằm trong `UrlTemplateImageryProvider`. |

Home vẫn là MapLibre. Hai trang không dùng chung camera hay chung instance bản đồ. Chúng chỉ giống nhau ở vỏ feature và ở link đi qua lại.

---

## 13. Đọc code theo thứ tự này

1. `services/type.ts` — bốn kiểu: waypoint, sample, plan, telemetry. Chú ý `altitudeMeters` là mét thật.
2. `services/api.ts` — `DISPLAY_ALTITUDE_SCALE`, `buildSamples`, `telemetryAt`, `displayAltitude` và `formatAltitude`.
3. `hooks/create-flight-scene.ts` — `createPosition`, polyline kế hoạch, `addWaypoint`, entity máy bay và `path`, rồi các hàm camera.
4. `hooks/use-fly-scene.ts` — chỗ React và Cesium gặp nhau.
5. `components/flight-sidebar.tsx` và `views/index.tsx` — nút nào gọi hàm nào.
6. `vite.config.ts` hàm `serveCesiumAssets` — vì sao Cesium cần static asset.

---

## 14. Bài tập nhỏ để thấy bản chất

Sửa một chỗ, tải lại `/fly`, nhìn một hiệu ứng.

1. **`DISPLAY_ALTITUDE_SCALE` từ 24 xuống 1.** Đường bay gần như dính mặt cầu khi xem toàn cảnh. Số mét trên nhãn không đổi. Đây là lý do có hệ số phóng.
2. **`leadTime: 120` và `trailTime: 30`.** Vệt vàng trở thành cửa sổ thời gian: 2 phút phía trước, 30 giây phía sau. Nét đứt vẫn là cả chuyến. Bạn đang thấy path bám clock, polyline thì không.
3. **`ArcType.NONE` thành `ArcType.GEODESIC`** trên polyline kế hoạch. Nhìn nghiêng một chặng đang lên cao và so với cột waypoint.
4. **`interpolationDegree: 5`.** Đường nội suy mượt hơn và có thể không đi đúng tâm từng mẫu. Bậc 1 là “nối các điểm đã tính”.
5. **`clockRange = ClockRange.CLAMPED`.** Hết 8 phút máy bay đứng ở Tân Sơn Nhất thay vì nhảy về Nội Bài.
6. **Tắt `depthTestAgainstTerrain`.** Thử nghiêng camera xuyên qua cầu và xem cột cao còn bị che không.
7. **Scene mode Columbus và 2D** trên widget Cesium. Cùng entity, độ cao còn đọc được ở Columbus; ở 2D bài toán chủ yếu còn lại là vị trí trên mặt phẳng.

---

## 15. Những gì trang này chưa làm

Biết phần chưa có sẽ đỡ lẫn với “Cesium chỉ có vậy”.

- Chưa có model máy bay glTF. `orientation` đã gắn `VelocityOrientationProperty` để bước đó chỉ còn thêm `model: { uri, minimumPixelSize }`.
- Chưa có địa hình DEM, 3D Tiles, hay bóng nắng theo giờ.
- Chưa stream CZML/JSON theo thời gian. Mẫu được dựng hết trong bộ nhớ trước khi Viewer mở.
- Quãng đường sidebar là haversine hình cầu, còn vị trí vẽ là điểm trên ellipsoid. Hai số sát nhau ở bậc kilomet của chuyến này, không phải cùng một công thức.
- Vận tốc không phải vận tốc không khí. Thời gian chia theo chiều dài chặng.

Tài liệu API tương ứng, bản CesiumJS hiện dùng trong repo:

- [SampledPositionProperty](https://cesium.com/learn/cesiumjs/ref-doc/SampledPositionProperty.html)
- [PathGraphics](https://cesium.com/learn/cesiumjs/ref-doc/PathGraphics.html)
- [PolylineGraphics](https://cesium.com/learn/cesiumjs/ref-doc/PolylineGraphics.html)
- [VelocityOrientationProperty](https://cesium.com/learn/cesiumjs/ref-doc/VelocityOrientationProperty.html)
- [Clock](https://cesium.com/learn/cesiumjs/ref-doc/Clock.html)
- [Viewer](https://cesium.com/learn/cesiumjs/ref-doc/Viewer.html)
