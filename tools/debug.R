# CLI-only debugger. The program cannot call this function through the V API.
v_debug <- new.env(parent=emptyenv())
v_debug$input <- file("stdin",open="r",encoding="UTF-8")
v_debug$step <- TRUE
v_debug$breaks <- integer()
v_pause <- function(file,line,frame) {
  if(!v_debug$step && !(line %in% v_debug$breaks)) return(invisible(NULL))
  cat("@ ", file, ":", line, "\n", sep="")
  names <- ls(frame,pattern="^V_")
  names <- names[!vapply(names,function(key) is.function(get(key,frame,inherits=FALSE)),logical(1))]
  labels <- sub("^V_","",names)
  display <- unname(v_names[labels])
  display[is.na(display)] <- labels[is.na(display)]
  repeat {
    cat("debug> ")
    flush(stdout())
    cmd <- readLines(v_debug$input,n=1L,warn=FALSE)
    if(!length(cmd)) quit(save="no",status=0L)
    parts <- strsplit(trimws(cmd),"[[:space:]]+")[[1]]
    op <- if(!length(parts)) "s" else parts[1]
    if(op %in% c("step","s","continue","c")) {
      v_debug$step <- op %in% c("step","s")
      return(invisible(NULL))
    }
    if(op %in% c("q","quit")) quit(save="no",status=0L)
    if(op %in% c("break","b","clear") && length(parts)==2L &&
       grepl("^[1-9][0-9]{0,5}$",parts[2])) {
      n <- as.integer(parts[2])
      v_debug$breaks <- if(op=="clear") setdiff(v_debug$breaks,n) else union(v_debug$breaks,n)
      cat("break:",v_debug$breaks,"\n")
    } else if(op %in% c("locals","l","print","p")) {
      ids <- if(op %in% c("l","locals")) seq_along(names) else which(display==parts[2] | labels==parts[2])
      if(!length(ids)) cat("∅\n")
      for(i in ids) {
        value <- get(names[i],frame,inherits=FALSE)
        txt <- if(is.list(value)) paste0("list[",length(value),"]") else
          paste(substr(as.character(utils::head(as.vector(value),8)),1,100),collapse=" ")
        cat(display[i]," = ",txt,if(length(value)>8) " …" else "","\n",sep="")
      }
    } else cat("step | break N | clear N | continue | locals | print NAME | quit\n")
  }
}
