# source("sdk/vlogic.R") from the checkout, or pass V_ROOT explicitly.
vlogic <- local({
  root <- normalizePath(Sys.getenv("V_ROOT",unset="."),mustWork=TRUE)
  source(file.path(root,"src","prolog.R"),local=TRUE,encoding="UTF-8")
  function(text,mode=c("context","strict","canonical","global"),node="node") {
    mode <- match.arg(mode)
    if (!is.character(text) || anyNA(text)) stop("E_TYPE")
    if (!length(text)) return(text)
    input <- tempfile()
    output <- tempfile()
    on.exit(unlink(c(input,output)),add=TRUE)
    writeLines(.v_pack(text),input)
    status <- system2(node,c(shQuote(file.path(root,"bin","v.mjs")),"logic","--r",mode),
                      stdin=input,stdout=output,timeout=30)
    if (status!=0L) stop("E_PROLOG")
    .v_unpack(readLines(output,warn=FALSE),length(text))
  }
})
