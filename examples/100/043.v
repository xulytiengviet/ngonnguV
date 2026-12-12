x lal takj_tizb(zuw_liwf("học sinh học"))
ko lal ["học","học sinh","sinh học"]
civq_tra(demb(x) <= 14)
haml cac_cakj(i) {
  neub (i > demb(x)) { traz_ved "" }
  cac_zogl lal []
  moig j trogp kozz(i, demb(x)) {
    tuk lal gep(x[kozz(i,j)])
    neub (thusf(tuk,ko)) {
      moig sau trogp cac_cakj(j+1) {
        zogl lal tuk
        neub (sau != "") { zogl lal gep([tuk,sau], " | ") }
        cac_zogl lal zays(cac_zogl, zogl)
      }
    }
  }
  traz_ved cac_zogl
}
a lal cac_cakj(1)
in_ra(demb(a), gep(a, "\n"))
