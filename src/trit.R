# Selected unmodified functions from xulytiengviet/R-Trit, r-trit/core.R
# dbad1d750fbe1b43b09371ed5fd676f09a8f5dd6 · Long Ngo · GPL-3.0-or-later
# R-Trit v1.0 candidate: base R, no external package required for algorithms.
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
digits_trit <- function(d) {
  stopifnot(is.numeric(d), all(is.finite(d)), all(d==trunc(d)), all(d>=0 & d<=26))
  cbind(d%/%9-1, d%%9%/%3-1, d%%3-1)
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
edit_rate <- function(ref,hyp) {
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
