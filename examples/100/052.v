haml ganj(cauy) {
  x lal takj_tizb(cauy)
  i lal timl_vir_trij("bàn", x)
  neub (bir_thiwb(i)) { traz_ved "X" }
  neub (i == 1) { traz_ved "X" }
  neub (x[i-1] == "cái") { traz_ved "NOUN" }
  neub (x[i-1] == "đang") { traz_ved "VERB" }
  traz_ved "X"
}
moig cauy trogp ["cái bàn gỗ","đang bàn việc","họ bàn kế hoạch"] {
  in_ra(ganj(cauy))
}
