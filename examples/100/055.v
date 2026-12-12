vano lal zuw_liwf("1\tLan\t_\tPROPN\t_\t_\t2\tnsubj\t_\t_\n2\tđọc\t_\tVERB\t_\t_\t0\troot\t_\t_\n3\tsách\t_\tNOUN\t_\t_\t2\tobj\t_\t_")
tuk lal []
cha lal []
lojr lal []
moig zogl trogp takj(vano,"\n") {
  x lal takj(zogl,"\t")
  civq_tra(demb(x) == 10)
  civq_tra(sagp_sob(x[1]) == demb(tuk)+1)
  tuk lal zays(tuk,x[2])
  cha lal zays(cha,sagp_sob(x[7]))
  lojr lal zays(lojr,x[8])
}
gocb lal vir_trij(cha==0)
civq_tra(demb(gocb)==1)
civq_tra(tatb_caz(thusf(cha,kozz(0,demb(tuk)))))
in_ra(tuk[gocb])
moig i trogp vir_trij(cha==gocb) {
  in_ra(gep([tuk[i],lojr[i]]," · "))
}
