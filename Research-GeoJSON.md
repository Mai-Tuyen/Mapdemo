GeoJSON 
I. Khái niệm
  GeoJSON (Geographic JavaScript Object Notation) là một định dạng dữ liệu mở dùng để biểu diễn các đối tượng địa lý (Geographic Data) dưới dạng JSON.
  GeoJSON thường được sử dụng để lưu trữ, trao đổi và hiển thị dữ liệu không gian trên bản đồ.
  
  Ví dụ, bạn muốn biểu diễn:
  
  Một điểm (Point): Vị trí của một cửa hàng.
  
  Một đường (LineString): Tuyến đường giao thông.
  
  Một vùng (Polygon): Ranh giới một tỉnh hoặc quốc gia.
  
  Một tập hợp đối tượng (FeatureCollection): Danh sách nhiều cửa hàng trên bản đồ.
  
  GeoJSON sử dụng hệ tọa độ WGS84 (EPSG:4326), với thứ tự tọa độ:
   [longitude,latitude] (kinh độ, vĩ độ)

 II. Các loại geometry trong GeoJSON
    1. Point
    Biểu diễn một vị trí duy nhất trên bản đồ (quán cafe, cửa hàng, bệnh viện)
    {
      "type": "Point",
      "coordinates": [106.7, 10.77]
    }

    2. LineString (Route)
    Biểu diễn một đường được nối từ nhiều tọa độ (tuyến đường, sông, đường bay)
    {
      "type": "LineString",
      "coordinates": [
        [106.7, 10.77],
        [106.8, 10.8],
        [106.9, 10.9]
        ]  
    }

    3.Polygon (ranh giới quận, hồ nước, khu đất)
      Biểu diễn 1 vùng khép kín có tọa đầu và tọa độ cuối trùng nhau
      {
        "type": "Polygon",
        "coordinates": [
          [
            [106.7, 10.7],
            [106.8, 10.7],
            [106.8, 10.8],
            [106.7, 10.8],
            [106.7, 10.7]
          ]
        ]
      }

  4. MultiPoint
     Biểu diễn nhiều điểm trong cùng một Geometry (nhiều vị trí cây ATM gần tôi)
       {
        "type": "MultiPoint",
        "coordinates": [
          [106.7, 10.7],
          [106.8, 10.8]
        ]
      }
  5. MultiLineString
     Biểu diễn nhiều đường độc lập (nhiều đoạn đường, nhiều tuyến sông)
     {
        "type": "MultiPolygon",
        "coordinates": [
          [[[106.7,10.7],[106.8,10.7],[106.8,10.8],[106.7,10.7]]],
          [[[107.0,10.7],[107.1,10.7],[107.1,10.8],[107.0,10.7]]]
        ]
     }
  6. MultiPolygon
     Biểu diễn nhiều vùng Polygon độc lập (các lô đất nằm trong phạm vi dự án)
     {
      "type": "MultiPolygon",
      "coordinates": [
        [[[106.7,10.7],[106.8,10.7],[106.8,10.8],[106.7,10.7]]],
        [[[107.0,10.7],[107.1,10.7],[107.1,10.8],[107.0,10.7]]]
      ]
     }
  7. GeometryCollection (gồm một tập hợp vị trí,tuyến đường và vùng địa lý)
     Tập hợp nhiều Geometry khác loại
     {
        "type": "GeometryCollection",
        "geometries": [
          {
            "type": "Point",
            "coordinates": [106.7, 10.7]
          },
          {
            "type": "LineString",
            "coordinates": [
              [106.7, 10.7],
              [106.8, 10.8]
            ]
          }
        ]
      }
III. Các thành phần chính trong một GeoJSON
  1. Geometry
    Các thông tin hình học của đối tượng địa lý
  2. Feature
     Feature kết hợp Geometry với các thuộc tính (properties) mô tả đối tượng (một cửa hàng có tọa độ và thông tin tên, địa chỉ)
     {
        "type": "Feature",
        "geometry": {
          "type": "Point",
          "coordinates": [106.7, 10.77]
        },
        "properties": {
          "name": "Coffee Shop",
          "address": "District 1",
          "category": "Cafe"
        }
      }

  3. FeatureCollection
     Là tập hợp nhiều Feature trong một đối tượng GeoJSON
     {
        "type": "FeatureCollection",
        "features": [
          {
            "type": "Feature",
            "geometry": {
              "type": "Point",
              "coordinates": [106.7, 10.77]
            },
            "properties": {
              "name": "Store A"
            }
          },
          {
            "type": "Feature",
            "geometry": {
              "type": "Point",
              "coordinates": [106.8, 10.8]
            },
            "properties": {
              "name": "Store B"
            }
          }
        ]
      }
