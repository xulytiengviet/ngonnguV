# R-Trit · shared runtime for R and ngonnguV. GPL-3.0-or-later.
# Native activation is explicit. Ordinary source() and WebR use portable R.
.rt <- new.env(parent=emptyenv())
.rt$lut <- local({
  d <- as.double(0:26)
  cbind(d%/%9-1, d%%9%/%3-1, d%%3-1)
})
rt_backend <- function() if(is.null(.rt$api)) "R" else "R+Vlang"
rt_use_vlang <- function(path=NULL) {
  if(is.null(path)) { .rt$api <- NULL; return(invisible(rt_backend())) }
  # Only call with a trusted binary built locally. R owns all output buffers.
  dll <- dyn.load(normalizePath(path,mustWork=TRUE),local=TRUE,now=TRUE)
  api <- getDLLRegisteredRoutines(dll)$.Call
  spec <- c(abi=0L,trits=1L,counts=2L,rms=1L,edit=2L)
  if(!all(names(spec) %in% names(api)) ||
     !all(vapply(api[names(spec)],function(x)x$numParameters,0L)==spec) ||
     !identical(.Call(api$abi),1L)) stop("R-Trit ABI 1 required")
  .rt$api <- api
  invisible(rt_backend())
}
.rt_int <- function(x,lo,hi) {
  if(is.integer(x) && !is.object(x)) {
    if(length(x) && !isTRUE(min(x)>=lo && max(x)<=hi)) stop("Invalid integer or out of range")
    return(as.integer(x))
  }
  if(!is.numeric(x) || anyNA(x) || any(!is.finite(x)) ||
     any(x<lo | x>hi) || any(x!=trunc(x))) stop("Invalid integer or out of range")
  as.integer(x)
}
# Teaching alphabet from labs 040/100, distinct from compressed file formats.
b27_digits <- function(code) {
  stopifnot(is.character(code),length(code)==1L,!is.na(code))
  d <- match(utf8ToInt(enc2utf8(code)),c(97:122,32L))-1L
  if(anyNA(d)) stop("Base27 requires a-z or one ASCII space per digit")
  d
}
b27_text <- function(d) intToUtf8(c(97:122,32L)[.rt_int(d,0,26)+1L])
digits_trit <- function(d) {
  if(!is.null(.rt$api) && is.integer(d) && !is.object(d)) return(.Call(.rt$api$trits,d))
  ids <- .rt_int(d,0,26)
  if(!is.null(.rt$api)) return(.Call(.rt$api$trits,ids))
  .rt$lut[ids+1L,,drop=FALSE]
}
rt_counts <- function(x,k) {
  stopifnot(length(k)==1L)
  k <- .rt_int(k,0,10000000)
  if(k>0 && !is.null(.rt$api) && is.integer(x) && !is.object(x)) return(.Call(.rt$api$counts,x,k))
  ids <- .rt_int(x,1,k)
  if(k==0L) return(integer())
  if(!is.null(.rt$api)) return(.Call(.rt$api$counts,ids,k))
  tabulate(ids,nbins=k)
}
rt_rms <- function(frames) {
  stopifnot(is.matrix(frames),is.numeric(frames),all(dim(frames)>0L))
  if(!is.double(frames)) storage.mode(frames) <- "double"
  if(!is.null(.rt$api)) return(.Call(.rt$api$rms,frames))
  stopifnot(all(is.finite(frames)))
  unname(sqrt(colMeans(frames*frames)))
}
# Each column is a pair. Sequence lengths may differ between a and b.
rt_rates <- function(a,b) {
  stopifnot(is.matrix(a),is.matrix(b),ncol(a)==ncol(b),all(c(dim(a),dim(b))>0),
            as.double(nrow(a))*nrow(b)*ncol(a)<=5e7)
  x <- matrix(.rt_int(a,0,.Machine$integer.max),nrow(a))
  y <- matrix(.rt_int(b,0,.Machine$integer.max),nrow(b))
  if(!is.null(.rt$api)) return(.Call(.rt$api$edit,x,y))
  vapply(seq_len(ncol(x)),function(i) .rt_edit(x[,i],y[,i]),0.0)
}
tokens <- function(x) {
  x <- tolower(enc2utf8(x))
  m <- gregexpr("[\\p{L}\\p{M}]+", x, perl=TRUE)
  regmatches(x,m)[[1L]]
}
entropy <- function(x) {
  if (!length(x)) return(0)
  p <- as.numeric(prop.table(table(x)))
  -sum(p*log2(p))
}
trit_digits <- function(m) {
  stopifnot(is.matrix(m), ncol(m)==3L, all(m %in% -1:1))
  as.vector((m+1)%*%c(9,3,1))
}
crt <- function(x) cbind(x%%4,x%%27)
crt_back <- function(m) (81*m[,1]+28*m[,2])%%108
ngrams <- function(x,n=2L) {
  if(length(x)<n) return(character())
  vapply(seq_len(length(x)-n+1L),function(i) paste(x[i:(i+n-1L)],collapse=" "), "")
}
freq <- function(x) sort(table(x),decreasing=TRUE)
cosine <- function(a,b) {
  v <- union(a,b); x <- as.numeric(table(factor(a,levels=v))); y <- as.numeric(table(factor(b,levels=v)))
  den <- sqrt(sum(x*x)*sum(y*y)); if(den==0) return(0); sum(x*y)/den
}
.rt_edit <- function(ref,hyp) {
  # Levenshtein over tokens, not characters.
  if(!length(ref)) return(if(!length(hyp)) 0 else NA_real_)
  prev <- 0:length(hyp)
  for(i in seq_along(ref)) {
    cur <- integer(length(hyp)+1L); cur[1]<-i
    for(j in seq_along(hyp)) cur[j+1L]<-min(cur[j]+1,prev[j+1L]+1,prev[j]+(ref[i]!=hyp[j]))
    prev<-cur
  }
  tail(prev,1)/length(ref)
}
edit_rate <- function(ref,hyp) {
  # Preserve R comparison and missing-value semantics outside the text fast path.
  if(is.null(.rt$api) || !length(ref) || !length(hyp) ||
     !is.character(ref) || !is.character(hyp) || anyNA(ref) || anyNA(hyp) ||
     as.double(length(ref))*length(hyp)>5e7) return(.rt_edit(ref,hyp))
  vocab <- unique(c(ref,hyp))
  rt_rates(matrix(match(ref,vocab)),matrix(match(hyp,vocab)))[[1L]]
}
softmax <- function(x) { z<-exp(x-max(x)); z/sum(z) }
markov <- function(docs, alpha=1) {
  xs<-lapply(docs,tokens); v<-sort(unique(unlist(xs)),method="radix")
  stopifnot(length(v)>0,alpha>0)
  m<-matrix(alpha,length(v),length(v),dimnames=list(v,v))
  for(x in xs) if(length(x)>1L) for(i in seq_len(length(x)-1L)) m[x[i],x[i+1L]]<-m[x[i],x[i+1L]]+1
  m/rowSums(m)
}
viterbi <- function(obs,A,B,pi) {
  n<-length(obs); k<-length(pi); stopifnot(n>0,all(obs %in% seq_len(ncol(B))))
  d<-matrix(-Inf,n,k); back<-matrix(1L,n,k); d[1,]<-log(pi)+log(B[,obs[1]])
  if(n>1) for(t in 2:n) for(j in seq_len(k)) {
    z<-d[t-1,]+log(A[,j]); back[t,j]<-which.max(z); d[t,j]<-max(z)+log(B[j,obs[t]])
  }
  path<-integer(n); path[n]<-which.max(d[n,])
  if(n>1) for(t in n:2) path[t-1]<-back[t,path[t]]
  list(path=path-2L,log_score=max(d[n,]))
}
f1 <- function(ref,pred) {
  tp<-sum(ref & pred); fp<-sum(!ref & pred); fn<-sum(ref & !pred)
  if(2*tp+fp+fn==0) return(0)
  2*tp/(2*tp+fp+fn)
}
