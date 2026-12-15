:- encoding(utf8).
:- module(cvnss, [resolve/2]).
:- set_prolog_flag(double_quotes, atom).
:- use_module(library(apply), [maplist/3, maplist/4]).
:- use_module(library(lists), [nth1/3, member/2, memberchk/2, reverse/2, max_list/2, append/2]).

% A small, inspectable teaching lexicon. A phrase is evidence only when
% BOTH forms occur in the two candidate domains at that boundary.
pair("tôi", "sẽ").
pair("sẽ", "học").
pair("tiếng", "việt").
pair("việt", "nam").
pair("xử", "lý").
pair("vật", "lý").
pair("lý", "thuyết").
pair("dữ", "liệu").
pair("hòa", "bình").
pair("hóa", "học").
pair("khóa", "học").
pair("hồ", "chí").
pair("chí", "minh").
pair("nước", "mỹ").
pair("mĩ", "thuật").
pair("tỷ", "lệ").
pair("nghệ", "sĩ").
pair("thí", "nghiệm").

% One-based lexicon indices, zero for a boundary. A zero preference denotes
% no source entry (the converter still supplies a compatibility spelling).
% Use an indexed term rather than a linear scan for each of N windows.
resolve(Request, Decisions) :-
    Request.mode == "global", !,
    compound_name_arguments(Lex, lex, Request.lex),
    maplist(global_segment(Lex, Request.pairs), Request.segments, Rows),
    append(Rows, Decisions).
resolve(Request, Decisions) :-
    memberchk(Request.mode, ["canonical", "context", "strict"]),
    compound_name_arguments(Lex, lex, Request.lex),
    maplist(decide(Lex, Request.mode, Request.pairs), Request.windows, Decisions).

domain(_, 0, []) :- !.
domain(Lex, I, Forms) :-
    arg(I, Lex, [Values, Default]),
    ( Default =:= 0 -> Forms = [] ; Forms = Values ).

edge(_, X, Y) :- pair(X, Y).
edge(Pairs, X, Y) :- member([X,Y], Pairs).

support(Left, _, Pairs, Form, ["left", Neighbour]) :-
    member(Neighbour, Left), edge(Pairs, Neighbour, Form).
support(_, Right, Pairs, Form, ["right", Neighbour]) :-
    member(Neighbour, Right), edge(Pairs, Form, Neighbour).

% Zero in the answer leaves the exact input token untouched. Keep every
% supporting neighbour, including disagreeing ones, for an auditable decision.
decide(Lex, Mode, Pairs, [L,I,R], [Choice,Reason,Evidence]) :-
    arg(I, Lex, [Forms,Default]),
    ( Default =:= 0 ->
        ( Mode == "canonical" -> Choice=1 ; Choice=0 ), Reason="unknown", Evidence=[]
    ; Forms = [_] ->
        Choice=1, Reason="unique", Evidence=[]
    ; Mode == "canonical" ->
        Choice=Default, Reason="canonical", Evidence=[]
    ; domain(Lex, L, Left), domain(Lex, R, Right),
      findall([K,Side,Word],
              (nth1(K, Forms, Form),
               support(Left, Right, Pairs, Form, [Side,Word])), Raw),
      sort(Raw, Evidence),
      findall(K, member([K,_,_], Evidence), Hits), sort(Hits, Supported),
      choose(Supported, Mode, Default, Choice, Reason)
    ).

choose([K], _, _, K, "context").
choose([_,_|_], _, _, 0, "conflict").
choose([], "strict", _, 0, "unresolved").
choose([], "context", D, D, "canonical").

% Global strict decoding: maximize the number of supported adjacent pairs.
% The forward/backward max-sum passes retain ALL optimal candidates, not
% merely the first best path. Unknown words cannot participate in a pair.
% Complexity O(sum |D_i|*|D_(i+1)|) transitions, linear storage in domains.
global_domain(Lex, I, Forms) :-
    arg(I, Lex, [Values, Default]),
    ( Default =:= 0 -> Forms = ['$unknown'] ; Forms = Values ).

global_segment(Lex, Pairs, Ids, Decisions) :-
    maplist(global_domain(Lex), Ids, Domains),
    score_rows(Domains, Pairs, forward, Forward),
    reverse(Domains, Rev),
    score_rows(Rev, Pairs, backward, BackRev),
    reverse(BackRev, Backward),
    global_decisions(Lex, Ids, Forward, Backward, Decisions).

score_rows([], _, _, []).
score_rows([Forms|Rest], Pairs, Dir, [First|Rows]) :-
    maplist(zero_score, Forms, First),
    score_tail(Rest, Pairs, Dir, First, Rows).
zero_score(Form, Form-0).
score_tail([], _, _, _, []).
score_tail([Forms|Rest], Pairs, Dir, Prev, [Row|Rows]) :-
    maplist(best_score(Prev, Pairs, Dir), Forms, Row),
    score_tail(Rest, Pairs, Dir, Row, Rows).
best_score(Prev, Pairs, Dir, Form, Form-Best) :-
    findall(S, (member(Other-P, Prev),
                edge_score(Pairs, Dir, Other, Form, W), S is P+W), Scores),
    max_list(Scores, Best).
edge_score(Pairs, forward, A, B, W) :-
    ( once(edge(Pairs, A, B)) -> W=1 ; W=0 ).
edge_score(Pairs, backward, A, B, W) :-
    ( once(edge(Pairs, B, A)) -> W=1 ; W=0 ).

global_decisions(_, [], [], [], []).
global_decisions(Lex, [I|Ids], [F|Fs], [B|Bs], [D|Ds]) :-
    arg(I, Lex, [Forms, Default]),
    ( Default =:= 0 -> D=[0,"unknown",[]]
    ; Forms = [_] -> D=[1,"unique",[]]
    ; maplist(total_score, F, B, Scores),
      max_list(Scores, Max),
      findall(K, nth1(K, Scores, Max), Winners),
      ( Winners=[K] -> D=[K,"global",[]]
      ; D=[0,"unresolved",[]] )
    ),
    global_decisions(Lex, Ids, Fs, Bs, Ds).
total_score(Form-A, Form-B, S) :- S is A+B.
