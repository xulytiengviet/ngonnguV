# Exactly 100 independently evaluated cases. Core failures are mandatory.
source("src/trit.R",encoding="UTF-8")
source("src/runtime.R",encoding="UTF-8")
source("src/study.R",encoding="UTF-8")
v_loc <- new.env()
source("src/contracts.R",encoding="UTF-8")
source("src/discrete.R",encoding="UTF-8")
rows <- list()
check <- function(group,i,run,expected,critical=FALSE) {
  ok <- tryCatch(isTRUE(all.equal(run(),expected,check.attributes=FALSE)),error=function(e) FALSE)
  rows[[length(rows)+1L]] <<- list(group=group,id=i,ok=ok,critical=critical)
  cat(sprintf("%s-%02d %s%s\n",group,i,if(ok)"PASS" else "FAIL",if(critical)" [mandatory]" else ""))
}
err <- function(f) tryCatch({f();FALSE},v_error=function(e) identical(e$code,"E_DATA"))
for(i in 1:10) {
  a <- c(i,i+1,i); b <- c(i+1,i+2)
  check("set-union",i,function()vd_union(a,b),i:(i+2))
  check("set-intersection",i,function()vd_intersect(a,b),i+1)
  check("set-difference",i,function()vd_difference(a,b),i)
  check("gcd",i,function()vd_gcd(12*i,-18*i),6*i)
  check("lcm",i,function()vd_lcm(12*i,18*i),36*i)
  check("inverse",i,function()vd_inverse(i,11),(1:10)[(i*(1:10))%%11==1])
  check("combination",i,function()vd_choose(i+2,2),(i+2)*(i+1)/2)
  n <- i+1; g <- matrix(0,n,n); g[cbind(1:i,2:n)] <- 1
  check("closure",i,function()vd_closure(g),upper.tri(g,diag=TRUE))
  check("bfs",i,function()vd_bfs(g,1),0:i)
}
# Nine domain truth-table rows and mandatory invalid-domain checks.
for(i in 1:9) {
  a <- ((i-1)%/%3)-1; b <- ((i-1)%%3)-1
  check("kleene",i,function()vd_kleene(a,b),min(a,b))
}
check("boundary",10,function() {
  all(err(function()vd_gcd(1.5,2)),err(function()vd_choose(53,1)),
      err(function()vd_inverse(1,1)),err(function()vd_bfs(matrix(0,2,2),3)),
      err(function()vd_closure(matrix(2,1,1))),err(function()vd_kleene(2,0)),
      err(function()vd_union(1,"a")),is.null(vd_inverse(6,9)),
      vd_gcd(0,0)==0,vd_lcm(0,5)==0,vd_choose(52,26)==495918532948104,
      identical(vd_bfs(matrix(0,2,2),1),c(0,-1)))
},TRUE,TRUE)
passed <- sum(vapply(rows,function(x)x$ok,FALSE))
critical <- all(vapply(rows,function(x)!x$critical||x$ok,FALSE))
stopifnot(length(rows)==100)
ok <- passed>=90 && critical
cat(sprintf("DISCRETE_AUDIT %d/100 mandatory=%s %s\n",passed,if(critical)"PASS" else "FAIL",if(ok)"PASS" else "FAIL"))
if(!ok)quit(status=1)
