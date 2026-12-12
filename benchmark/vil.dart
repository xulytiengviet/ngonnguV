import 'package:vil/vil.dart';
import 'package:vil/native_functions/clock_function.dart';
void main(List<String> args) {
  // Expose the interpreter's own clock at the scope used by its resolver.
  Vil.interpreter.environment.define('clock', ClockFunction());
  Vil.runFile(args.single);
}
