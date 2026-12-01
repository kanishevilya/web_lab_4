package lab4.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class StudentInfo {
    private final String name;
    private final String group;
    private final String variant;

    public StudentInfo(@Value("${student.name}") String name,
                       @Value("${student.group}") String group,
                       @Value("${student.variant}") String variant) {
        this.name = name;
        this.group = group;
        this.variant = variant;
    }

    public String getName() { return name; }
    public String getGroup() { return group; }
    public String getVariant() { return variant; }
}
