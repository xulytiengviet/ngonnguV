# V · runtime on base R. The compiler includes trit.R, runtime.R, study.R and contracts.R.
v_bad <- function() v_raise("E_DATA","Giá trị không hợp lệ")
v_require <- function(x) { if (!isTRUE(x)) v_bad() }
v_nat <- function(n, zero=FALSE) {
  v_require(is.numeric(n) && length(n)==1L && is.finite(n) &&
              n==trunc(n) && n>=as.integer(!zero) && n<=1e6)
  n
}
v_test <- function(x) {
  if (!is.logical(x) || length(x)!=1L || is.na(x))
    v_raise("E_TYPE","Điều kiện cần một giá trị đúng hoặc sai")
  x
}
v_assert <- function(x) {
  if (!v_test(x)) v_raise("E_ASSERT","Kiểm tra thất bại")
  invisible(TRUE)
}
v_out <- function(...) {
  for (x in list(...)) {
    if (is.null(x)) { cat("rogg\n"); next }
    if (is.logical(x)) {
      z <- x
      z[] <- ifelse(is.na(x),"thiwb",ifelse(x,"dugj","sai"))
      x <- z
    }
    if (is.list(x) || is.matrix(x)) print(x,quote=FALSE)
    else if (!is.null(names(x)) && length(x)) {
      cat(paste(names(x),format(unname(x),trim=TRUE),sep="\t"),sep="\n")
    } else cat(paste(x,collapse=" "), "\n", sep="")
  }
  invisible(NULL)
}
v_input <- function(default="") if(nzchar(v_data)) v_data else default
v_get <- function(x,i) x[[i]]
v_in <- function(x,s) x %in% s
v_seq <- function(a,b,d=if(a<=b) 1 else -1) {
  v_require(is.numeric(c(a,b,d)) && length(c(a,b,d))==3L &&
            all(is.finite(c(a,b,d))) && d!=0 && (b-a)/d>=0 && (b-a)/d<1e6)
  seq(a,b,by=d)
}
v_rep <- function(x,n) {
  v_require(length(x)*v_nat(n,TRUE)<=1e6)
  rep(x,n)
}
v_matrix <- function(x,n,m) {
  v_require(v_nat(n)*v_nat(m)==length(x))
  matrix(x,n,m,byrow=TRUE)
}
v_matmul <- function(x,y) {
  v_require(is.matrix(x) && is.matrix(y) && ncol(x)==nrow(y) && nrow(x)*ncol(y)<=1e6)
  x %*% y
}
v_tokens <- function(x) {
  v_require(is.character(x) && !anyNA(x))
  x <- v_fold(x)
  if (length(x)==1L && nchar(x,type="bytes")<4096L) return(tokens(x))
  # Avoid repeated Unicode substring offsets on long UTF-8 documents.
  text <- gsub("[^\\p{L}\\p{M}]+"," ",tolower(enc2utf8(x)),perl=TRUE)
  parts <- as.character(unlist(strsplit(text," ",fixed=TRUE),use.names=FALSE))
  parts[nzchar(parts)]
}
v_count <- function(x) length(v_tokens(x))
v_ngram <- function(x,k=2L) {
  v_nat(k)
  if (k<=length(x)) v_require(k*(length(x)-k+1)<=5e6)
  ngrams(x,k)
}
v_freq <- function(x) {
  keys <- unique(x)
  counts <- rt_counts(match(x,keys),length(keys))
  sort(stats::setNames(counts,keys),decreasing=TRUE,method="radix")
}
v_relative <- function(x) v_freq(x)/length(x)
v_ttr <- function(x) if(length(x)) length(unique(x))/length(x) else NA_real_
v_rate <- function(x,y) {
  v_require(as.double(length(x))*length(y)<=4e6)
  edit_rate(x,y)
}
v_distance <- function(x,y) {
  v_require(is.character(x) && is.character(y) && length(x)==1L && length(y)==1L &&
            as.double(nchar(x))*nchar(y)<=4e6)
  as.numeric(utils::adist(x,y))
}
v_words <- function(x,lex) {
  v_require(is.character(lex) && is.character(x) && length(x)==1L)
  x <- v_fold(x)
  lex <- unique(trimws(tolower(v_fold(lex))))
  sizes <- sort(unique(c(1L,lengths(strsplit(lex," ",fixed=TRUE)))),decreasing=TRUE)
  v_require(max(sizes)<=100)
  # A punctuation boundary must not silently join two multi-syllable words.
  parts <- strsplit(x,"[^\\p{L}\\p{M}\\h]+",perl=TRUE)[[1L]]
  one <- function(part) {
    w <- tokens(part)
    i <- 1L
    ans <- character(length(w))
    while(i<=length(w)) {
      for(n in sizes) {
        if(i+n-1L>length(w)) next
        s <- paste(w[i:(i+n-1L)],collapse=" ")
        if(n==1L || s %in% lex) break
      }
      ans[i] <- gsub(" ","_",s,fixed=TRUE)
      i <- i+n
    }
    ans[nzchar(ans)]
  }
  as.character(unlist(lapply(parts,one),use.names=FALSE))
}
v_split <- function(x,sep) {
  v_require(is.character(x) && length(x)==1L && is.character(sep) && length(sep)==1L)
  strsplit(x,sep,fixed=TRUE)[[1L]]
}
v_join <- function(x,sep=" ") paste(x,collapse=sep)
v_contains <- function(x,s) grepl(s,x,fixed=TRUE)
v_replace <- function(x,s,r) gsub(s,r,x,fixed=TRUE)
v_bytes <- function(x) nchar(enc2utf8(x),type="bytes")

# Conversion dictionary generated from the public CVNSS4.0 API, never from a
# one-to-one inversion. Original spellings and canonical readings stay separate.
v_lookup <- function(words,col) {
  if (col==2L) {
    needs <- grepl("\\p{M}",words,perl=TRUE)
    if (!any(needs)) return(words)
    if (!all(needs)) {
      words[needs] <- v_lookup(words[needs],col)
      return(words)
    }
  }
  i <- match(words,v_dict[[1L]])
  if(anyNA(i)) {
    missing <- utils::head(unique(words[is.na(i)]),64L)
    stop(paste0("Ngoài từ điển của chương trình · V_DICT[",paste(missing,collapse=" "),"]"),call.=FALSE)
  }
  v_dict[[col]][i]
}
v_map <- function(x,col) {
  v_require(is.character(x) && !anyNA(x))
  if (!length(x)) return(x)
  # Delimit letter runs in one PCRE pass and split once. A marker that cannot
  # overlap itself preserves arbitrary input separators, including control text.
  inner <- ""
  repeat {
    sep <- paste0("\036",inner,"\037")
    if (!any(grepl(sep,x,fixed=TRUE))) break
    inner <- paste0("~",inner,inner)
  }
  marked <- gsub("([\\p{L}\\p{M}]+)",paste0(sep,"\\1",sep),x,perl=TRUE)
  parts <- strsplit(marked,sep,fixed=TRUE)
  flat <- as.character(unlist(parts,use.names=FALSE))
  words <- grepl("^[\\p{L}\\p{M}]",flat,perl=TRUE)
  if (any(words)) flat[words] <- v_lookup(flat[words],col)
  if(length(x)==1L) return(paste0(flat,collapse=""))
  groups <- factor(rep(seq_along(parts),lengths(parts)),levels=seq_along(parts))
  vapply(split(flat,groups),paste0,"",collapse="",USE.NAMES=FALSE)
}
v_nfc <- function(x) v_map(x,2L)
v_fold <- function(x) if (any(grepl("\\p{M}",x,perl=TRUE))) v_nfc(x) else x
v_plain <- function(x) v_map(x,3L)
v_encode <- function(x) v_map(x,4L)
v_decode <- function(x) v_map(x,5L)
v_candidates <- function(x) {
  v_require(is.character(x) && length(x)==1L && grepl("^[A-Za-z]+$",x))
  strsplit(v_lookup(x,6L),"|",fixed=TRUE)[[1L]]
}
v_ambiguous <- function(x) vapply(x,function(w) length(v_candidates(w))>1L,logical(1),USE.NAMES=FALSE)
v_exact <- function(x) v_decode(v_encode(x))==x
v_keep <- function(x) list(gocb=x,mas=v_encode(x))
v_restore <- function(p) {
  v_require(is.list(p) && identical(names(p),c("gocb","mas")) && identical(v_encode(p[[1]]),p[[2]]))
  p[[1]]
}
v_crt <- function(x) {
  v_require(is.numeric(x) && all(is.finite(x)) && all(x==trunc(x) & x>=0 & x<108))
  crt(x)
}
v_crt_back <- function(m) {
  v_require(is.matrix(m) && is.numeric(m) && ncol(m)==2L && all(m[,1] %in% 0:3) && all(m[,2] %in% 0:26))
  as.vector(v_pair[cbind(m[,1]+1L,m[,2]+1L)])
}
v_quant <- function(x,threshold) {
  v_require(length(threshold)==1L && is.finite(threshold) && threshold>=0)
  ifelse(abs(x)>=threshold,sign(x),0)
}
v_markov <- function(x,a=1) {
  v_require(is.character(x) && length(unique(unlist(lapply(x,v_tokens),use.names=FALSE)))<=1000L && length(a)==1L && is.finite(a) && a>0)
  markov(v_fold(x),a)
}
v_path <- function(obs,A,B,p) {
  v_require(identical(dim(A),c(3L,3L)) && is.matrix(B) && nrow(B)==3L && length(p)==3L &&
              all(is.finite(c(A,B,p))) && all(c(A,B,p)>=0) && abs(sum(p)-1)<1e-7 &&
              all(abs(rowSums(A)-1)<1e-7) && all(abs(rowSums(B)-1)<1e-7))
  res <- viterbi(obs,A,B,p)
  v_require(is.finite(res$log_score))
  res$path
}
v_f1 <- function(x,y) {
  v_require(is.logical(x) && is.logical(y) && length(x)==length(y) && !anyNA(c(x,y)))
  f1(x,y)
}

# Runtime type tags use the same spelling as the catalog. Numeric integers and
# doubles are one public type. Missingness is a property of the value.
v_type <- function(x) {
  if (is.null(x)) return("rogg")
  if (is.function(x)) return("haml")
  if (is.matrix(x)) return("ma_tranf")
  if (is.list(x)) return("zahp_sakj")
  if (is.logical(x)) return("lalf_lij")
  if (is.numeric(x)) return("sob")
  if (is.character(x)) return("chuw")
  v_bad()
}
v_expect <- function(x,template) {
  if(v_type(x)!=v_type(template))
    v_raise("E_TYPE",paste("Cần kiểu",v_type(template),"nhưng nhận",v_type(x)))
  x
}
v_callable <- function(f) {
  if(!is.function(f)) v_raise("E_TYPE","Cần một hàm")
  f
}
v_each <- function(xs,f) {
  v_require(!is.function(xs) && length(xs)<=1e6)
  lapply(xs,v_callable(f))
}
v_try <- function(value,fallback) {
  line <- v_loc$line
  tryCatch(value,error=function(e) {
    # Recompilation is an internal signal and must reach the compiler.
    v_handle(e)
    v_loc$line <- line
    fallback
  })
}
