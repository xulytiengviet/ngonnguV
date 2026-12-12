# V 0.4 · Value contracts and diagnostics. All state belongs to one evaluation.
v_loc$steps <- 0L
v_tick <- function(line) {
  v_loc$line <- line
  v_loc$steps <- v_loc$steps + 1L
  if(v_loc$steps>1000000L) v_raise("E_LIMIT","Vượt một triệu bước lặp và lần gọi hàm")
  invisible(TRUE)
}
v_raise <- function(code,message) {
  stop(structure(list(message=message,call=NULL,code=code),
                 class=c("v_error","error","condition")))
}
v_issue <- function(e) {
  msg <- conditionMessage(e)
  if(inherits(e,"v_error")) code <- e$code
  else if(startsWith(msg,"Ngoài từ điển của chương trình · V_DICT[")) code <- "E_DICT"
  else code <- "E_RUNTIME"
  structure(list(code,v_loc$line,msg),class="v_issue")
}
v_handle <- function(e) {
  item <- v_issue(e)
  if(item[[1L]] %in% c("E_LIMIT","E_DICT")) stop(e)
  item
}
v_part <- function(item,k) {
  if(!inherits(item,"v_issue")) v_raise("E_TYPE","Cần một lỗi đã bắt")
  item[[k]]
}
v_error_code <- function(item) v_part(item,1L)
v_error_line <- function(item) v_part(item,2L)
v_error_text <- function(item) v_part(item,3L)
v_abort <- function(msg) {
  if(!is.character(msg) || length(msg)!=1L || is.na(msg)) v_raise("E_TYPE","Lời báo lỗi phải là một chuỗi")
  v_raise("E_USER",msg)
}
v_kind <- function(x) {
  if(is.null(x)) return("rogg")
  if(is.function(x)) return("haml")
  if(is.list(x)) return("zahp_sakj")
  if(is.matrix(x)) {
    if(is.numeric(x)) return("bagz_sob")
    return(if(is.character(x)) "bagz_chuw" else "bagz_lalf_lij")
  }
  tag <- if(is.character(x)) "chuw" else if(is.logical(x)) "lalf_lij" else "sob"
  if(length(x)==1L) {
    if(is.na(x)) return("thiwb")
    return(tag)
  }
  paste0("zays_",tag)
}
v_contract <- function(x,tag,line) {
  force(x)
  v_loc$line <- line
  flat <- is.null(dim(x)) && !is.list(x) && !is.null(x)
  scalar <- flat && length(x)==1L && !anyNA(x)
  ok <- switch(tag,
    sob=scalar && is.numeric(x) && is.finite(x),
    chuw=scalar && is.character(x),
    lalf_lij=scalar && is.logical(x),
    zays_sob=flat && is.numeric(x) && all(is.finite(x)),
    zays_chuw=flat && is.character(x) && !anyNA(x),
    zays_lalf_lij=flat && is.logical(x) && !anyNA(x),
    bagz_sob=is.matrix(x) && is.numeric(x) && all(is.finite(x)),
    zahp_sakj=is.list(x) && !is.null(x),
    rogg=is.null(x), FALSE)
  if(!ok) v_raise("E_TYPE",paste0("Cần ",tag,", nhận ",v_kind(x)," hoặc giá trị ngoài miền"))
  x
}
v_invoke <- function(line,x) {
  force(x)
  v_loc$line <- line
  x
}
v_bound <- function(x) {
  if(length(x)>1e6) v_raise("E_LIMIT","Dãy vượt một triệu phần tử")
  x
}
# Check writes before R allocates an expanded array. Validate a copy before binding it.
v_put <- function(x,index,value) {
  force(value)
  sizes <- if(length(index)==2L) dim(x) else length(x)
  if(length(sizes)!=length(index)) v_raise("E_INDEX","Sai số chiều")
  for(i in seq_along(index)) {
    z <- index[[i]]
    names_i <- if(length(index)==1L) names(x) else dimnames(x)[[i]]
    ok <- !anyNA(z) && (is.null(z) ||
      (is.numeric(z) && all(is.finite(z)) && all(z==trunc(z)) && all(abs(z)<=sizes[i])) ||
      (is.logical(z) && length(z)<=sizes[i]) ||
      (is.character(z) && all(nzchar(z)) && all(z %in% names_i)))
    if(!ok) v_raise("E_INDEX","Chỉ số ghi nằm ngoài miền")
  }
  if(length(index)==1L) x[index[[1L]]] <- value
  else x[index[[1L]],index[[2L]]] <- value
  v_bound(x)
}
v_trits <- function(x) {
  v_require(is.numeric(x) && length(x)<=333333L && all(is.finite(x)) &&
            all(x==trunc(x)) && all(x>=0 & x<=26))
  if(rt_backend()=="R+Vlang") return(digits_trit(x))
  v_digits[as.integer(x)+1L,,drop=FALSE]
}
v_base27 <- function(x) {
  v_require(is.character(x) && length(x)==1L && !is.na(x))
  values <- match(strsplit(x,"",fixed=TRUE)[[1L]],v_alphabet)-1L
  if(anyNA(values)) v_raise("E_BASE27","Cần mã gồm chữ thường a đến z và dấu cách")
  values
}
v_unbase27 <- function(x) {
  v_require(is.numeric(x) && all(is.finite(x)) && all(x==trunc(x)) && all(x>=0 & x<27))
  paste0(v_alphabet[as.integer(x)+1L],collapse="")
}

v_read <- function(x,index) {
  if(length(index)==1L) return(v_bound(x[index[[1L]]]))
  if(!is.matrix(x)) v_raise("E_INDEX","Cần ma trận cho hai chỉ số")
  extent <- function(z,n) {
    if(is.logical(z)) return(max(n,length(z)))
    if(is.numeric(z) && any(z<0,na.rm=TRUE)) return(n)
    length(z)
  }
  if(as.double(extent(index[[1L]],nrow(x)))*extent(index[[2L]],ncol(x))>1e6)
    v_raise("E_LIMIT","Vùng đọc vượt một triệu phần tử")
  v_bound(x[index[[1L]],index[[2L]]])
}
