# V: bounded discrete algorithms, portable base R and WebR. No file or shell effects.
vd_set <- function(a,b) {
  good <- function(x) is.atomic(x) && is.null(dim(x)) && !anyNA(x) &&
    (is.character(x) || is.logical(x) || (is.numeric(x) && all(is.finite(x))))
  v_require(good(a) && good(b) && length(a)+length(b)<=1e6 &&
    (typeof(a)==typeof(b) || (is.numeric(a)&&is.numeric(b))))
}
vd_union <- function(a,b) { vd_set(a,b); union(a,b) }
vd_intersect <- function(a,b) { vd_set(a,b); intersect(a,b) }
vd_difference <- function(a,b) { vd_set(a,b); setdiff(a,b) }
vd_int <- function(x,lo=-1e6,hi=1e6) {
  v_require(is.numeric(x) && length(x)==1L && is.finite(x) && x==trunc(x) && x>=lo && x<=hi)
  as.double(x)
}
vd_gcd <- function(a,b) {
  a <- abs(vd_int(a)); b <- abs(vd_int(b))
  while(b!=0) { r <- a%%b; a <- b; b <- r }
  a
}
vd_lcm <- function(a,b) {
  a <- abs(vd_int(a)); b <- abs(vd_int(b))
  if(a==0 || b==0) return(0)
  (a/vd_gcd(a,b))*b
}
vd_inverse <- function(a,m) {
  a <- vd_int(a); m <- vd_int(m,2,1e6)
  r <- m; s <- a%%m; t <- 0; u <- 1
  while(s!=0) {
    q <- floor(r/s); rr <- r-q*s; tt <- t-q*u
    r <- s; s <- rr; t <- u; u <- tt
  }
  if(r!=1) return(NULL)
  t%%m
}
vd_choose <- function(n,k) {
  n <- vd_int(n,0,52); k <- vd_int(k,0,n)
  k <- min(k,n-k)
  # Pascal recurrence uses integer-valued doubles; all entries < 2^53.
  a <- c(1,rep(0,k))
  if(n>0 && k>0) for(i in seq_len(n)) for(j in seq(min(i,k),1)) a[j+1] <- a[j+1]+a[j]
  a[k+1]
}
vd_matrix <- function(a) {
  v_require(is.matrix(a) && (is.numeric(a)||is.logical(a)) &&
    nrow(a)==ncol(a) && nrow(a)<=256 && !anyNA(a) && all(a %in% c(0,1)))
  a!=0
}
vd_closure <- function(a) {
  a <- vd_matrix(a); n <- nrow(a)
  if(n==0) return(a)
  diag(a) <- TRUE
  for(k in seq_len(n)) for(i in which(a[,k])) a[i,] <- a[i,] | a[k,]
  a
}
vd_bfs <- function(a,start) {
  a <- vd_matrix(a); n <- nrow(a); start <- vd_int(start,1,n)
  d <- rep(-1,n); d[start] <- 0
  q <- integer(n); q[1] <- start; head <- 1L; tail <- 1L
  while(head<=tail) {
    u <- q[head]; head <- head+1L
    for(v in which(a[u,] & d<0)) { d[v] <- d[u]+1; tail <- tail+1L; q[tail] <- v }
  }
  d
}
vd_kleene <- function(a,b) {
  v_require(is.numeric(a)&&is.numeric(b)&&is.null(dim(a))&&is.null(dim(b))&&
    length(a)==length(b)&&length(a)<=1e6&&!anyNA(a)&&!anyNA(b)&&
    all(a %in% -1:1)&&all(b %in% -1:1))
  pmin(a,b)
}
