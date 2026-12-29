package main
import "testing"
func TestProcess(t *testing.T) {
if got, _ := process("reverse", "abc"); got != "cba" {
t.Error("reverse is wrong:", got)
}
if got, _ := process("count", "one"); got != "1 word" {
t.Error("count is wrong:", got)
}
if got, _ := process("sum", "5 10 2"); got != "17" {
t.Error("sum is wrong:", got)
}
if _, err := process("sum", "5 cat"); err == nil {
t.Error("expected an error")
}
}
