bagz lal takj("abcdefghijklmnopqrstuvwxyz ","")
moig cauy trogp ["tôi sẽ học","tôi soec học"] {
  x lal takj_tizb(cauy)
  mas lal mas_hoaj(cauy)
  sob lal timl_vir_trij(takj(mas,""),bagz)-1
  civq_tra(kogy batb_cil(bir_thiwb(sob)))
  sogj lal sagp_sob(chylq_vir(tam_fany(sob)))
  vir lal tuk_tam_fany(ma_tranf(sogj,demb(sob),3))
  ved lal gep(bagz[vir+1],"")
  civq_tra(ved==mas)
  docr lal takj_tizb(jaiz_mas(ved))
  fur lal vir_trij(x!=docr)
  in_ra(cauy,mas,demb(sogj),gep(docr)==cauy,demb(fur))
  neub (demb(fur)>0) { in_ra(fur,x[fur]) }
  docr[fur] lal x[fur]
  civq_tra(gep(docr)==cauy)
  in_ra(gep(docr))
}
