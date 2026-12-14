# A private, line-framed UTF-8 channel for a vector of strings. Prefixing
# each field also distinguishes "" from a vector of length zero.
.v_pack <- function(x) {
  if (!is.character(x) || anyNA(x)) stop("E_TYPE")
  if (length(x)>16384L || sum(nchar(x))>524288L) stop("E_LIMIT")
  field <- function(s) paste0("+",paste(sprintf("%02x",as.integer(charToRaw(enc2utf8(s)))),collapse=""))
  paste(vapply(x,field,"",USE.NAMES=FALSE),collapse=",")
}
.v_unpack <- function(line,n) {
  if (length(line)!=1L) stop("E_PROLOG")
  fields <- strsplit(line,",",fixed=TRUE)[[1]]
  if (length(fields)!=n || !all(startsWith(fields,"+"))) stop("E_PROLOG")
  decode <- function(s) {
    if (s=="+") return("")
    i <- seq.int(2L,nchar(s),by=2L)
    value <- rawToChar(as.raw(strtoi(substring(s,i,i+1L),16L)))
    Encoding(value) <- "UTF-8"
    value
  }
  vapply(fields,decode,"",USE.NAMES=FALSE)
}
.v_live <- function(tag) {
  force(tag)
  input <- file("stdin",open="r",encoding="UTF-8")
  function(x) {
    v_require(is.character(x) && !anyNA(x))
    if (!length(x)) return(x)
    cat(tag,.v_pack(x),"\n",file=stderr(),sep="")
    flush(stderr())
    .v_unpack(readLines(input,n=1L,warn=FALSE),length(x))
  }
}
