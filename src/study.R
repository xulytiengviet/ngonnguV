# Reusable primitives for V, adapted from R-Trit teaching exercises.
# Long Ngo · GPL-3.0-or-later · see docs/NGUON.md.
v_named <- function(x,n) {
  v_require(length(x)==length(n))
  stats::setNames(x,n)
}
v_order <- function(x,desc=FALSE) order(x,decreasing=desc,method="radix")
v_row <- function(m,i) { v_require(is.matrix(m) && length(i)==1L); m[i,] }
v_col <- function(m,j) { v_require(is.matrix(m) && length(j)==1L); m[,j] }
v_chi <- function(x,k) stats::pchisq(x,k,lower.tail=FALSE)
v_diag <- function(m) { v_require(is.matrix(m)); diag(m) }
v_outer <- function(x,y) {
  v_require(is.numeric(x) && is.numeric(y) && as.double(length(x))*length(y)<=1e6)
  outer(x,y)
}
v_boot <- function(n,a,b,k,seed) {
  v_require(length(n)>0 && length(n)==length(a) && length(n)==length(b) &&
            all(is.finite(c(n,a,b))) && all(n>0) && all(a>=0 & b>=0) &&
            length(n)*v_nat(k)<=2e6 && k<=10000 && length(seed)==1L)
  had <- exists(".Random.seed",envir=.GlobalEnv,inherits=FALSE)
  if(had) old <- .GlobalEnv$.Random.seed
  on.exit(if(had) assign(".Random.seed",old,.GlobalEnv) else rm(".Random.seed",envir=.GlobalEnv))
  set.seed(seed)
  replicate(k,{ i <- sample.int(length(n),replace=TRUE); sum(b[i]-a[i])/sum(n[i]) })
}
v_points <- function(x) vapply(enc2utf8(x),function(t)
  paste(sprintf("U+%04X",utf8ToInt(t)),collapse=" "), "",USE.NAMES=FALSE)
v_hex <- function(x) vapply(enc2utf8(x),function(t)
  paste(sprintf("%02X",as.integer(charToRaw(t))),collapse=""),"",USE.NAMES=FALSE)
v_bytes_hex <- function(s) {
  v_require(is.character(s) && length(s)==1L && !is.na(s) && nchar(s)%%2L==0L &&
            !grepl("[^0-9A-Fa-f]",s))
  if (!nzchar(s)) return(raw(0))
  i <- seq(1L,nchar(s),2L)
  as.raw(strtoi(substring(s,i,i+1L),16))
}
v_unhex <- function(x) vapply(x,function(s){
  b <- v_bytes_hex(s)
  v_require(!any(b==as.raw(0)))
  t <- rawToChar(b)
  v_require(validUTF8(t))
  Encoding(t) <- "UTF-8"
  t
},"",USE.NAMES=FALSE)
v_sentences <- function(x,abbr) {
  v_require(is.character(x) && length(x)==1L && is.character(abbr) &&
            length(abbr)<=256L && all(nzchar(abbr)) && !grepl("\037",x,fixed=TRUE))
  for(a in abbr) x <- gsub(a,gsub(".","\037",a,fixed=TRUE),x,fixed=TRUE)
  gsub("\037",".",strsplit(x,"(?<=[.!?])\\s+",perl=TRUE)[[1L]],fixed=TRUE)
}
v_edges <- function(x) utils::head(cumsum(lengths(strsplit(x,"_",fixed=TRUE))),-1L)
v_bmes <- function(x) {
  k <- lengths(strsplit(x,"_",fixed=TRUE))
  v_require(all(k>0))
  unlist(lapply(k,function(n) if(n==1L) "S" else c("B",rep("M",n-2L),"E")),use.names=FALSE)
}
v_ner <- function(x,names,tags) {
  v_require(is.character(x) && is.character(names) && is.character(tags) &&
    length(names)==length(tags) && length(names)>0 && !anyDuplicated(names))
  size <- sort(unique(lengths(strsplit(names," ",fixed=TRUE))),decreasing=TRUE)
  v_require(min(size)>0 && max(size)<=100 && length(x)*length(size)<=1e6)
  y <- rep("O",length(x))
  i <- 1L
  while(i<=length(x)){
    take <- 1L
    for(k in size) {
      last <- i+k-1L
      if(last>length(x)) next
      j <- match(paste(x[i:last],collapse=" "),names)
      if(is.na(j)) next
      y[i] <- paste0("B-",tags[j])
      if(k>1L) y[(i+1L):last] <- paste0("I-",tags[j])
      take <- k
      break
    }
    i <- i+take
  }
  y
}
v_bio <- function(x) {
  if(!length(x)) return(integer())
  prev <- c("O",utils::head(x,-1L))
  which(!grepl("^(O|[BI]-.+)$",x) | (startsWith(x,"I-") & prev!=x & prev!=sub("^I-","B-",x)))
}
v_merge <- function(x) rle(x)$values
v_say <- function(x) {
  digits <- c("không","một","hai","ba","bốn","năm","sáu","bảy","tám","chín")
  m <- gregexpr("[0-9]+",x)
  regmatches(x,m) <- lapply(regmatches(x,m),function(xs)
    vapply(xs,function(s) paste(digits[as.integer(strsplit(s,"")[[1L]])+1L],collapse=" "),"",USE.NAMES=FALSE))
  x
}
v_space <- function(x) trimws(gsub("[[:space:]]+"," ",x,perl=TRUE))
v_redact <- function(x) {
  y <- gsub("[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}","[EMAIL]",x)
  gsub("(?<![0-9])0[0-9]{9}(?![0-9])","[ĐT]",y,perl=TRUE)
}
v_counts <- function(docs) {
  xs <- lapply(docs,v_tokens); vocab <- unique(unlist(xs,use.names=FALSE))
  n <- length(vocab)
  v_require(n>0 && length(xs)*as.double(n)<=1e6)
  m <- do.call(rbind,lapply(xs,function(x) tabulate(match(x,vocab),nbins=n)))
  colnames(m) <- vocab
  m
}
v_context <- function(docs,k) {
  xs <- lapply(docs,v_tokens); vocab <- unique(unlist(xs,use.names=FALSE))
  n <- length(vocab)
  v_require(n>0 && n<=1000L && v_nat(k)*sum(lengths(xs))<=1e6)
  m <- matrix(0,n,n,dimnames=list(vocab,vocab))
  for(x in xs) {
    a <- match(x,vocab)
    for(i in seq_along(a)) for(j in max(1L,i-k):min(length(a),i+k))
      if(i!=j) m[a[i],a[j]] <- m[a[i],a[j]]+1
  }
  m
}
v_svd <- function(m,k) {
  v_require(is.matrix(m) && is.numeric(m) && max(dim(m))<=512 && v_nat(k)<=min(dim(m)))
  s <- svd(m,nu=k,nv=k)
  z <- sweep(s$u,2,s$d[seq_len(k)],"*")
  list(z,z%*%t(s$v))
}
v_pi <- function() pi
v_grid <- function(a,b,n) seq(a,b,length.out=v_nat(n))
v_fft <- function(x) {
  v_require(is.numeric(x) && length(x)>0 && length(x)<=262144L)
  Mod(stats::fft(x))[seq_len(floor(length(x)/2)+1)]
}
v_listen <- function(x,rate) {
  v_require(is.numeric(x) && all(is.finite(x)) && length(x)>0 && length(x)<=48000 &&
            v_nat(rate)>=8000 && rate<=48000)
  sink <- getOption("V.audio")
  if(is.function(sink)) sink(rate,as.integer(round(pmin(1,pmax(-1,x))*32767)))
  invisible(NULL)
}
v_hash <- function(x) vapply(enc2utf8(x),function(s)
  as.character(tools::sha256sum(bytes=charToRaw(s))),"",USE.NAMES=FALSE)
v_hmac <- function(x,key) {
  v_require(is.character(key) && length(key)==1L && nzchar(key))
  sha <- function(raw_bytes) v_bytes_hex(as.character(tools::sha256sum(bytes=raw_bytes)))
  k <- charToRaw(enc2utf8(key))
  if(length(k)>64L) k <- sha(k)
  k <- c(k,raw(64L-length(k)))
  vapply(enc2utf8(x),function(s) {
    inner <- sha(c(xor(k,as.raw(0x36)),charToRaw(s)))
    paste(as.character(sha(c(xor(k,as.raw(0x5c)),inner))),collapse="")
  },"",USE.NAMES=FALSE)
}
