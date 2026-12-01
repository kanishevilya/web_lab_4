package lab4.controller;

import lab4.storage.ResultStorage;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;

@Controller
public class StatsController {
    private final ResultStorage storage;

    public StatsController(ResultStorage storage) {
        this.storage = storage;
    }

    @GetMapping("/")
    public String index(Model model) {
        model.addAttribute("stats", storage.getStats());
        return "index";
    }

    @PostMapping("/clear")
    public String clear() {
        storage.clear();
        return "redirect:/";
    }
}
