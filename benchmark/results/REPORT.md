# Đối chứng V 0.5.0 · 595 phép đo

[Cách đo và giới hạn](../README.md) · [Máy thử](env.json) · [Số liệu thô](raw.csv) · [Ngữ liệu](corpus.csv)

## Văn bản trong 100 bài học

Cả năm cách chạy cùng đếm được **122** lần xuất hiện của “tiếng” trong **11,680** đơn vị. Mỗi lượt khởi động tiến trình mới. Thời gian gồm đọc dữ liệu, dịch, chạy và ghi kết quả.

| Cách chạy | Trung vị (ms) | Nhỏ nhất – lớn nhất (ms) | Đơn vị/giây | RSS đỉnh trung vị (MiB) |
|---|---:|---:|---:|---:|
| V vòng lặp | 303.43 | 285.49 – 327.72 | 38,494 | 60.4 |
| ViScript | 7.85 | 6.24 – 8.80 | 1,488,501 | 9.9 |
| ViL | 318.22 | 295.28 – 1299.74 | 36,704 | 158.6 |
| VietScript | 119.86 | 108.10 – 216.44 | 97,445 | 51.6 |
| V vector | 254.17 | 238.97 – 317.43 | 45,953 | 50.2 |

## Thời gian khởi động

Trung vị năm lần chạy chương trình in số 0, bao gồm nạp công cụ và thoát tiến trình.

| Cách chạy | ms |
|---|---:|
| V | 212.78 |
| ViScript | 2.96 |
| ViL | 220.92 |
| VietScript | 106.20 |

## Cả tiến trình, trung vị năm lần

Đơn vị ms. Ký hiệu <1 chỉ kết quả dưới một mili giây. Không chia tỉ số với ô này.

| Tác vụ | Cỡ | V vòng lặp | ViScript | ViL | VietScript | V vector |
|---|---:|---:|---:|---:|---:|---:|
| Đếm Việt | 1024 | 263.20 | 3.26 | 287.87 | 113.90 | 216.69 |
| Đếm Việt | 16384 | 338.12 | 6.80 | 400.23 | 117.41 | 204.89 |
| Đếm Việt | 65536 | 685.84 | 17.41 | 778.40 | 117.52 | 234.14 |
| Cặp tiếng Việt | 1024 | 241.07 | 3.78 | 294.56 | 112.76 | 223.58 |
| Cặp tiếng Việt | 16384 | 384.25 | 7.64 | 440.45 | 121.60 | 231.41 |
| Cặp tiếng Việt | 65536 | 813.86 | 21.06 | 740.35 | 119.22 | 219.64 |
| Tích trit | 1024 | 229.61 | 3.55 | 317.68 | 112.47 | 222.07 |
| Tích trit | 16384 | 339.37 | 5.97 | 397.05 | 114.57 | 261.48 |
| Tích trit | 65536 | 695.84 | 9.30 | 731.04 | 118.08 | 218.17 |

## Trong phiên, trung vị bảy lần sau một lượt làm nóng

Đơn vị ms. Ký hiệu <1 chỉ kết quả dưới một mili giây. Không chia tỉ số với ô này.

| Tác vụ | Cỡ | V vòng lặp | ViScript | ViL | VietScript | V vector |
|---|---:|---:|---:|---:|---:|---:|
| Đếm Việt | 1024 | 8.00 | &lt;1 | 9.00 | &lt;1 | &lt;1 |
| Đếm Việt | 16384 | 125.00 | 3.00 | 116.00 | &lt;1 | &lt;1 |
| Đếm Việt | 65536 | 445.00 | 14.00 | 486.00 | &lt;1 | 1.00 |
| Cặp tiếng Việt | 1024 | 8.00 | &lt;1 | 9.00 | &lt;1 | &lt;1 |
| Cặp tiếng Việt | 16384 | 127.00 | 4.00 | 118.00 | &lt;1 | 1.00 |
| Cặp tiếng Việt | 65536 | 466.00 | 16.00 | 455.00 | &lt;1 | 2.00 |
| Tích trit | 1024 | 6.00 | &lt;1 | 8.00 | &lt;1 | &lt;1 |
| Tích trit | 16384 | 93.00 | 2.00 | 116.00 | &lt;1 | &lt;1 |
| Tích trit | 65536 | 401.00 | 7.00 | 458.00 | &lt;1 | 2.00 |
