// ViL does not have a built-in list literal. The adapter exposes only indexed
// input access. The actual loop, equality test and count are evaluated by ViL.
import 'package:vil/vil.dart';
import 'package:vil/vil_callable.dart';
import 'package:vil/interpreter.dart';

class At implements VilCallable {
  final List<String> words;
  At(this.words);
  @override
  int get argsSize => 1;
  @override
  dynamic call(Interpreter interpreter, List<dynamic> arguments) =>
      words[(arguments.single as num).toInt()];
}
void main(List<String> args) {
  final at = At(args[1].split(' '));
  Vil.interpreter = Interpreter(globals:{'doc':at});
  Vil.interpreter.environment.define('doc',at);
  Vil.runFile(args[0]);
}
