import c01 from './chapters/01.mjs';
import c02 from './chapters/02.mjs';
import c03 from './chapters/03.mjs';
import c04 from './chapters/04.mjs';
import c05 from './chapters/05.mjs';
import c06 from './chapters/06.mjs';
import c07 from './chapters/07.mjs';
import c08 from './chapters/08.mjs';
import c09 from './chapters/09.mjs';
import c10 from './chapters/10.mjs';
export const chapters = [
  [
    "Tiếng, ký hiệu và mã",
    "tokenization n-gram trit base27 crt cvnss"
  ],
  [
    "Xác suất và suy luận",
    "entropy quantization markov viterbi hmm trit"
  ],
  [
    "Đánh giá mô hình",
    "benchmark ser cer f1 llm lls"
  ],
  [
    "Unicode và trit",
    "chuẩn hóa chuyển đổi mã hoán vị cvnss4.0 trit"
  ],
  [
    "Tách từ và phục hồi dấu",
    "segmenter word segmentation tokenization bpe"
  ],
  [
    "Từ loại và thực thể",
    "pos tagging ner bio named entity recognition"
  ],
  [
    "Vectơ từ và Word2Vec",
    "word embeddings word2vec skip-gram cbow"
  ],
  [
    "Nhận dạng tiếng nói",
    "speech to text stt asr tín hiệu âm thanh"
  ],
  [
    "Tổng hợp tiếng nói",
    "speech synthesis tts tss g2p tín hiệu âm thanh"
  ],
  [
    "An toàn và kiểm chuẩn",
    "bảo mật an toàn benchmark đánh giá đồ án"
  ]
];
export const levels = ["","Cơ bản","Ứng dụng","Nâng cao"];
export const samples = [...c01, ...c02, ...c03, ...c04, ...c05, ...c06, ...c07, ...c08, ...c09, ...c10];
