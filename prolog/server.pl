:- encoding(utf8).
:- use_module(core).
:- use_module(library(http/json)).
:- use_module(library(readutil)).
:- initialization(main, main).

% A private stdin/stdout channel. Never read a query or consult a user path.
main :-
    set_stream(user_input, encoding(utf8)),
    set_stream(user_output, encoding(utf8)),
    repeat,
      read_line_to_string(user_input, Line),
      ( Line == end_of_file -> !
      ; ( catch(answer(Line, Reply), _, fail) -> true ; Reply = _{error:"E_PROLOG"} ),
        json_write_dict(current_output, Reply, [width(0)]), nl, flush_output, fail
      ).

answer(Line, _{decisions:Rows}) :-
    atom_json_dict(Line, Request, [value_string_as(atom)]),
    once(cvnss:resolve(Request, Rows)).
