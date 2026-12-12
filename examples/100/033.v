x lal ["a","á","ă","ắ","â","ấ"]
amy lal ["a","ă","â"]
thahp lal ["ngang","sắc"]
moig chuw trogp x {
  j lal timl_vir_trij(chuw,x) - 1
  hagl lal fand_wyly(j/2) + 1
  cotf lal j % 2 + 1
  civq_tra(x[(hagl-1)*2+cotf] == chuw)
  in_ra(gep([chuw, amy[hagl], thahp[cotf]]))
}
