source("src/trit.R",encoding="UTF-8")
v <- read.delim("interop/base27.tsv",colClasses=c("integer","character","character","character"))
stopifnot(identical(v$id,0:26))
stopifnot(identical(b27_digits(paste0(intToUtf8(strtoi(v$symbol_hex,16L),multiple=TRUE),collapse="")),0:26))
m <- digits_trit(v$id)
stopifnot(all(trit_digits(m)==v$id))
for(i in seq_len(nrow(v))) {
  stopifnot(paste0(c("-","0","+")[m[i,]+2],collapse="")==v$trits[i])
  stopifnot(sum((m[i,]+1)*c(1,4,16))==strtoi(v$packed_hex[i],16L))
}
stopifnot(all(crt_back(crt(0:107))==0:107))
cat("INTEROP PASS: 27 symbols and 108 CRT residues\n")
