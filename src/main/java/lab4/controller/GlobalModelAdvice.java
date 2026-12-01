package lab4.controller;

import lab4.service.StudentInfo;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ModelAttribute;

@ControllerAdvice
public class GlobalModelAdvice {
    private final StudentInfo studentInfo;

    public GlobalModelAdvice(StudentInfo studentInfo) {
        this.studentInfo = studentInfo;
    }

    @ModelAttribute("student")
    public StudentInfo student() {
        return studentInfo;
    }
}
