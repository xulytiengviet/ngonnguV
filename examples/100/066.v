v lal ma_tranf([0.2,-0.1],2,1)
u lal ma_tranf([0.4,0.3,-0.3,0.2],2,2)
nhans lal ma_tranf([1,0],2,1)
haml matb(p) {
  traz_ved -togq(nhans*loy_ga(p) + (1-nhans)*loy_ga(1-p))
}
p lal haml_cogp(nhany_ma_tranf(u,v))
doiq lal nhany_ma_tranf(chylq_vir(u),p-nhans)
moix lal v - 0.2*doiq
q lal haml_cogp(nhany_ma_tranf(u,moix))
in_ra(laml_tronl([matb(p),matb(q)],5), matb(q) < matb(p))
