v lal ma_tranf([0.1,0.2,-0.2,0.1],2,2)
u lal ma_tranf([0.2,0.1,0.1,0.2,
  -0.1,0.1,-0.2,0.2],4,2)
g lal ma_tranf([1,1,0,0,0,0,1,1],2,4)
haml do(a,b) {
  traz_ved haml_cogp(nhany_ma_tranf(a,chylq_vir(b)))
}
haml matb(p) {
  traz_ved -togq(g*loy_ga(p)+(1-g)*loy_ga(1-p))
}
trusx lal matb(do(v,u))
moig i trogp kozz(1,60) {
  e lal do(v,u) - g
  x lal nhany_ma_tranf(e,u)
  h lal nhany_ma_tranf(chylq_vir(e),v)
  v lal v - 0.1*x
  u lal u - 0.1*h
}
p lal do(v,u)
in_ra(laml_tronl([trusx, matb(p)],5))
in_ra(laml_tronl(p,3))
in_ra(tatb_caz((p > 0.5) == g))
