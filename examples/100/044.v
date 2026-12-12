x lal takj_tizb(zuw_liwf("học sinh học"))
ko lal ["học","học sinh","sinh học"]
p lal [0.4,0.2,0.4]
n lal demb(x)
civq_tra(n > 0 val n <= 64)
divq lal zays(0,laph_lair(-1e9,n))
trusx lal laph_lair(0,n)
moig j trogp kozz(1,n) {
  moig i trogp kozz(1,j) {
    tuk lal gep(x[kozz(i,j)])
    u lal timl_vir_trij(tuk,ko)
    neub (bir_thiwb(u)) { tifb }
    moix lal divq[i] + loy_ga(p[u])
    neub (moix > divq[j+1]) {
      divq[j+1] lal moix
      trusx[j] lal i
    }
  }
}
civq_tra(trusx[n] > 0)
a lal []
cujb_cauy lal n
ki (cujb_cauy > 0) {
  vir lal trusx[cujb_cauy]
  a lal zays(gep(x[kozz(vir, cujb_cauy)]), a)
  cujb_cauy lal vir-1
}
in_ra(gep(a," | "), laml_tronl(mus(divq[n+1]),5))
